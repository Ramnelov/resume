import "./App.css";
import ReactMarkdown from "react-markdown";
import resume from "./content/resume.md?raw";
import ThemeFavicon from "./components/ThemeFavicon";

function App() {
  return (
    <>
      <ThemeFavicon />
      <main className="resume">
        <ReactMarkdown>{resume}</ReactMarkdown>
      </main>
    </>
  );
}

export default App;
