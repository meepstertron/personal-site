import Terminal, {getFile} from "../../terminal.ts";
import {useState} from "react";

export default function TextEditorWindow(terminalClass: Terminal, path:string) {

    const [currentPath, setCurrentPath] = useState(path)
    const [textContent, setTextContent] = useState(getFile(terminalClass.fs, currentPath)?.content)


    return (
        <textarea onChange={(e) => setTextContent(e.target.value)} value={textContent} className="w-full h-full">

        </textarea>
    );
}