import WorkspacePage from "./WorkspacePage";

/**
 * Route for an app that runs in the desktop shell (Notes, Spotify, Netflix): the host
 * window only holds an empty fallback while the shell opens the app's floating window.
 */
export default function AppRoutePage(props: { currentPath: string; title: string; description: string }) {
  return (
    <WorkspacePage currentPath={props.currentPath} title={props.title} description={props.description} noindex>
      <div className="app-route-fallback" aria-hidden="true" />
    </WorkspacePage>
  );
}
