/**
 * Stands in for prices and checkout inside the iPhone and iPad app, where a plan
 * may only be sold through Apple's own purchase screen. We don't offer that yet,
 * so billing must stay off until we do (see mobile/README.md).
 */
export function NoPlanInApp() {
  return <p className="p-message my-6">This account doesn&apos;t have an active plan, and plans can&apos;t be started in the app. Everything your learners earned is saved.</p>;
}
