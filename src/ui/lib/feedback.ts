/**
 * Feedback board ("PleaseNoBugs"): users report bugs, share ideas and vote, or
 * leave a star review — signed with the wallet they already have.
 *
 * The board is optional infrastructure: with no project/server configured the
 * entry point disappears and the app behaves exactly as before. Configure it
 * with NEXT_PUBLIC_PNB_PROJECT and NEXT_PUBLIC_PNB_SERVER.
 *
 * The widget is loaded on demand (a menu tap), so its bundle never sits in the
 * first paint of Home.
 */

const project = (process.env.NEXT_PUBLIC_PNB_PROJECT ?? "").trim();
const server = (process.env.NEXT_PUBLIC_PNB_SERVER ?? "").trim();

/** True only when both the project id and the board server are configured. */
export const feedbackConfigured = project.length > 0 && server.length > 0;

let opening = false;

/**
 * Open the board over the current screen (a sheet on a phone, a panel on wide
 * screens). Resolves once the overlay is up; a missing configuration is a
 * silent no-op, and a load failure is swallowed so a menu tap can never break
 * the screen behind it.
 */
export async function openFeedback(): Promise<boolean> {
  if (!feedbackConfigured || opening) return false;
  opening = true;
  try {
    const { open } = await import("pleasenobugs");
    open({
      project,
      server,
      theme: "light",
      appName: "Thence",
    });
    return true;
  } catch {
    return false;
  } finally {
    opening = false;
  }
}
