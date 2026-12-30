// Puts the pictures in mobile/app-store on the App Store version that is being
// prepared. It only adds pictures: it never submits, publishes or deletes.
// Each folder is named <device>-<width>x<height>; files show in name order.
import { createPrivateKey, sign } from "node:crypto";
import { readdir, readFile } from "node:fs/promises";
import { join } from "node:path";

const API = "https://api.appstoreconnect.apple.com";
const BUNDLE_ID = "app.sunsharp";
const LOCALE = "en-US";
const TYPE = "APP_SCREENSHOT";
const folder = join(import.meta.dirname, "..", "app-store");

const { APP_STORE_KEY_ID, APP_STORE_ISSUER_ID, APP_STORE_KEY } = process.env;
if (!APP_STORE_KEY_ID || !APP_STORE_ISSUER_ID || !APP_STORE_KEY) {
  throw new Error("The App Store Connect key is not set. See mobile/README.md.");
}
const privateKey = createPrivateKey(APP_STORE_KEY);

function token() {
  const now = Math.floor(Date.now() / 1000);
  const encode = (value) => Buffer.from(JSON.stringify(value)).toString("base64url");
  const body = `${encode({ alg: "ES256", kid: APP_STORE_KEY_ID, typ: "JWT" })}.${encode({
    iss: APP_STORE_ISSUER_ID, iat: now, exp: now + 600, aud: "appstoreconnect-v1",
  })}`;
  const signature = sign("sha256", Buffer.from(body), { key: privateKey, dsaEncoding: "ieee-p1363" });
  return `${body}.${signature.toString("base64url")}`;
}

async function api(method, path, data) {
  const response = await fetch(`${API}${path}`, {
    method,
    headers: { Authorization: `Bearer ${token()}`, "Content-Type": "application/json" },
    body: data ? JSON.stringify({ data }) : undefined,
  });
  const text = await response.text();
  if (!response.ok) throw new Error(`${method} ${path} answered ${response.status}: ${text}`);
  return text ? JSON.parse(text) : null;
}

const one = (type, id) => ({ data: { type, id } });

async function upload(name, bytes, library) {
  const { data: image } = await api("POST", "/v1/appAssetLibraryImages", {
    type: "appAssetLibraryImages",
    attributes: {
      fileName: name, fileSize: bytes.length,
      category: "APP_SCREENSHOTS_AND_PREVIEWS", referenceName: name,
    },
    relationships: { assetLibrary: one("appAssetLibraries", library) },
  });
  for (const part of image.attributes.uploadOperations) {
    const response = await fetch(part.url, {
      method: part.method,
      headers: Object.fromEntries(part.requestHeaders.map((header) => [header.name, header.value])),
      body: bytes.subarray(part.offset, part.offset + part.length),
    });
    if (!response.ok) throw new Error(`Sending ${name} answered ${response.status}`);
  }
  await api("PATCH", `/v1/appAssetLibraryImages/${image.id}`, {
    type: "appAssetLibraryImages", id: image.id, attributes: { uploaded: true },
  });
  for (let tries = 0; tries < 60; tries++) {
    const { data } = await api("GET", `/v1/appAssetLibraryImages/${image.id}`);
    const { state, stateDetails } = data.attributes;
    if (state === "PREPARE_FOR_SUBMISSION") return image.id;
    if (state === "FAILED") throw new Error(`Apple refused ${name}: ${JSON.stringify(stateDetails)}`);
    await new Promise((resolve) => setTimeout(resolve, 3000));
  }
  throw new Error(`Apple is still processing ${name} after three minutes.`);
}

const { data: [app] } = await api("GET", `/v1/apps?filter[bundleId]=${BUNDLE_ID}`);
if (!app) throw new Error(`No app with the bundle ID ${BUNDLE_ID}.`);
const { data: versions } = await api("GET", `/v1/apps/${app.id}/appStoreVersions?filter[platform]=IOS`);
// A version Apple sent back can be edited just like a new one.
const EDITABLE = ["PREPARE_FOR_SUBMISSION", "REJECTED", "METADATA_REJECTED", "DEVELOPER_REJECTED"];
const version = versions.find(({ attributes }) =>
  EDITABLE.includes(attributes.appVersionState ?? attributes.appStoreState));
if (!version) throw new Error("No version can be edited right now.");
const { data: localizations } = await api("GET", `/v1/appStoreVersions/${version.id}/appStoreVersionLocalizations`);
const localization = localizations.find(({ attributes }) => attributes.locale === LOCALE);
if (!localization) throw new Error(`The version has no ${LOCALE} page.`);
const { data: library } = await api("GET", `/v1/apps/${app.id}/assetLibrary`);
const { data: [{ attributes: catalog }] } = await api("GET", "/v1/appAssetLibraryRefData");
const { specMappings } = catalog.placementTypes.find((entry) =>
  Object.values(entry).includes(TYPE));
console.log(`Version ${version.attributes.versionString}, ${LOCALE}`);

const sets = (await readdir(folder, { withFileTypes: true })).filter((entry) => entry.isDirectory());
for (const { name: set } of sets) {
  const [width, height] = set.split("-").at(-1).split("x").map(Number);
  const specs = catalog.imageSpecs.filter(({ dimensions: size, compatiblePlacementTypes }) =>
    size?.minWidth === width && size.maxWidth === width &&
    size.minHeight === height && size.maxHeight === height &&
    compatiblePlacementTypes.includes(TYPE)).map(({ specId }) => specId);
  // The catalog names the group differently from one list to the next, so take
  // the mapping's own identifier, whichever field holds it.
  const groups = specMappings
    .filter((mapping) => mapping.specs.some((spec) => specs.includes(spec)))
    .map((mapping) => Object.entries(mapping).find(([key, value]) => key !== "specs" && typeof value === "string")?.[1]);
  if (!groups.length || groups.includes(undefined)) {
    throw new Error(`No place for ${width}x${height} pictures. Mappings: ${JSON.stringify(specMappings)}`);
  }

  const empty = [];
  for (const group of groups) {
    const { data } = await api("GET",
      `/v1/appStoreVersionLocalizations/${localization.id}/placements?filter[placementType]=${TYPE}&filter[placementGroup]=${group}`);
    if (data.length) console.log(`${group}: already has ${data.length} pictures, left alone`);
    else empty.push(group);
  }
  if (!empty.length) continue;

  const files = (await readdir(join(folder, set))).filter((file) => file.endsWith(".jpg")).sort();
  const images = [];
  for (const file of files) {
    images.push(await upload(`${set}-${file}`, await readFile(join(folder, set, file)), library.id));
  }
  for (const group of empty) {
    const placed = [];
    for (const image of images) {
      const { data } = await api("POST", "/v1/appAssetLibraryPlacements", {
        type: "appAssetLibraryPlacements",
        attributes: { placementType: TYPE, placementGroup: group },
        relationships: {
          image: one("appAssetLibraryImages", image),
          appStoreVersionLocalization: one("appStoreVersionLocalizations", localization.id),
        },
      });
      placed.push({ type: "appAssetLibraryPlacements", id: data.id });
    }
    await api("POST", "/v1/appAssetLibraryPlacementOrderingRequests", {
      type: "appAssetLibraryPlacementOrderingRequests",
      attributes: { placementGroup: group },
      relationships: {
        orderedPlacements: { data: placed },
        appStoreVersionLocalization: one("appStoreVersionLocalizations", localization.id),
      },
    });
    console.log(`${group}: added ${placed.length} pictures`);
  }
}
