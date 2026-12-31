import Terminal, {getFile, getPath} from "../../terminal.ts";
import FolderIcon from "../../assets/Icon=Folder.png";
import FileIcon from "../../assets/Icon=File.png"
import {ArrowUpRight, CornerRightUp} from "lucide-react";
import {useState} from "react";
import ImageViewerWindow from "./imageviewer.tsx";

export default function FileBrowserWindow(terminalClass: Terminal, path:string) {
    const [currentPath, setCurrentPath] = useState(path);
    const [tick, setTick] = useState(0)
    return (
        <div className="px-0 flex flex-col gap-4 pt-1 mb-2" key={tick}>
            <div>
                <div className="flex w-full items-center mb-2 gap-2" onClick={() => {
                    setCurrentPath(currentPath.split("/").slice(0, -1).join("/"));
                    setTick(tick+1);
                }}>
                    <button className="w-6 h-6 hover:bg-gray-200 flex justify-center items-center rounded">
                        <CornerRightUp width={16} className="text-gray-400" />
                    </button>
                    <div className="bg-gray-200  rounded p-1  px-4 w-full text-sm">
                        {currentPath}
                    </div>
                </div>
                <hr/>
                <div className="flex flex-wrap flex-row gap-2">
                    {getFile(terminalClass.fs, currentPath)?.children?.map((file) => {

                        if (file.type == "link") {
                            let fileJson;

                            try {
                                fileJson = JSON.parse(file.content ? file.content : "")
                            } catch {
                                fileJson = {icon: "", redir: ""}
                            }

                            if (!fileJson.icon || !fileJson.redir) return (
                                <div className='flex flex-col items-center justify-center w-fit rounded p-2 hover:outline hover:outline-blue-600 hover:bg-blue-300/50 '>
                                    <img src="" alt="" width="48" />
                                    <span>{file.name} ??</span>
                                </div>
                            );
                            return (
                                <a className='flex flex-col items-center justify-center w-fit rounded p-2 hover:outline hover:outline-blue-600 hover:bg-blue-300/50 ' href={fileJson.redir} target="_blank">
                                    <div>
                                        <span className="text-white relative top-14">↗</span>
                                        <img src={fileJson.icon} alt="" width="48" />

                                    </div>

                                    <span>{file.name}</span>
                                </a>
                            )
                        }

                        if (file.type == "folder") {
                            return (
                                <button className='flex flex-col items-center justify-center w-fit rounded p-2 hover:outline hover:outline-blue-600 hover:bg-blue-300/50 cursor-pointer' onClick={() => {
                                    setCurrentPath(currentPath+"/"+file.name)
                                }}>
                                    <img src={FolderIcon} alt="" width="48" />
                                    <span>{file.name}</span>
                                </button>
                            )
                        }

                        let image = "";
                        if (file.name.endsWith(".png")) {
                            try {
                                image = JSON.parse(file.content).image;
                            } catch {
                                image = {FileIcon}
                            }

                        }


                        return (
                            <div className='flex flex-col items-center justify-center w-fit rounded p-2 hover:outline hover:outline-blue-600 hover:bg-blue-300/50 ' onClick={() => {
                                if (file.name.endsWith(".txt")) {
                                    return
                                } else if (file.name.endsWith(".png")) {

                                    const path = getPath(terminalClass.fs, file);
                                    if (!path) return;

                                    const newWindow = {id: Math.random().toString(36).slice(2), title: "Image Viewer", width: 600, height: 400, content: () => ImageViewerWindow(terminalClass, path), icon: FolderIcon, position: {x: window.innerWidth/2 - 300, y: window.innerHeight/2 - 200}};

                                    terminalClass.setWindows((prevWindows) => [...prevWindows, newWindow])
                                    console.log(newWindow)
                                }
                            }}>
                                <img src={image} alt="" width="48" />
                                <span>{file.name}</span>
                            </div>
                        )
                    })}
                </div>
            </div>

        </div>
    )
}