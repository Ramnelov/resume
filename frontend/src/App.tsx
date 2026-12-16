import "./App.css";
import resume from "./content/resume.md?raw";
import ThemeFavicon from "./components/ThemeFavicon";
import MarkdownRenderer from "./components/MarkdownRenderer";

function App() {
  return (
    <>
      <ThemeFavicon />
      <main className="resume">
        <MarkdownRenderer content={resume} />
      </main>
    </>
  );
}

export default App;
