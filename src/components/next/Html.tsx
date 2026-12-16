/** Raw HTML with no wrapper element of its own (replacement for <Fragment set:html>). */
export default function Html({ html }: { html: unknown }) {
  return <span style={{ display: "contents" }} dangerouslySetInnerHTML={{ __html: String(html ?? "") }} />;
}
