import "./App.css";
import ReactMarkdown from "react-markdown";
import resume from "./content/resume.md?raw";

function App() {
  return (
    <main className="resume">
      <ReactMarkdown>{resume}</ReactMarkdown>
    </main>
  );
}

export default App;
