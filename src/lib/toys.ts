/** A toy character from the shop: bought once with tokens and kept for good. */
export type Character = { id: string; name: string; image: string; price: number };
/** What a child has to spend and which toys are theirs (see get_my_train in the database). */
export type ToyBox = { balance: number; characterCatalog?: Character[]; characters?: string[] };
