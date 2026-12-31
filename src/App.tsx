
import './App.css'
import background from  "./assets/bg.jpg"
import InformationIcon from "./assets/Icon=Information.png"
import TerminalIcon from "./assets/Icon=Terminal.png"
import GithubIcon from "./assets/github.png"
import UserStarIcon from "./assets/Icon=user-star.png"
import FolderIcon from "./assets/Icon=Folder.png"
import FileIcon from "./assets/Icon=File.png"
import ImageIcon from "./assets/Icon=Image.png"
import {BatteryCharging, BatteryFull, Globe, Sparkles, Volume2} from "lucide-react";
import Window from "./components/window.tsx";
import {useEffect, useRef, useState} from "react";
import AboutWindow from "./components/windows/about.tsx";
import WhoAmIWindow from "./components/windows/whoami.tsx";
import WhereAmIWindow from "./components/windows/whereami.tsx";
import TerminalWindow from "./components/windows/terminal.tsx";
import Terminal, {getFile, getPath} from "./terminal.ts";
import FileBrowserWindow from "./components/windows/filebrowser.tsx";
import ImageViewerWindow from "./components/windows/imageviewer.tsx";


function App() {
    const terminalClass = useRef(null);
    if (!terminalClass.current) {
        terminalClass.current = new Terminal();
    }

    const [windows, setWindows] = useState([

        {id: "2", title: "Who am I?", width: 400, height: 200, content: WhoAmIWindow, icon: UserStarIcon, position: {x: 60, y: 75}},
/*        {id: "3", title: "Where am I?", width: 400, height: 250, content: WhereAmIWindow, position: {x: 345, y: 400}},
        {id: "4", title: "Terminal", width: 600, height: 400, content: TerminalWindow, icon: TerminalIcon, position: {x: 850, y: 30}},*/
        {id: "5", title: "Image Viewer - Doodle.png", content: () => ImageViewerWindow(terminalClass.current, "/home/jan/Pictures/doodle.png"), width: 200, icon:ImageIcon}
    ])



    useEffect(() => {
        // @ts-expect-error current is not null.
        terminalClass.current.setWindows = setWindows;
        // @ts-expect-error current is not null.
        terminalClass.current.Windows = windows;
    }, [setWindows]);

    const [startMenuOpen, setStartMenuOpen] = useState(false);
    const [systemPanelOpen, setSystemPanelOpen] = useState(false)


    function raiseToTop(id: string) {
        console.log(`raise to top: ${id}`)
        setWindows(prevWindows => {
            const index = prevWindows.findIndex(w => w.id === id);
            if (index === -1) return prevWindows;

            const targetWindow = prevWindows[index];
            const filteredWindows = prevWindows.filter(w => w.id !== id);
            return [...filteredWindows, targetWindow];
        });
    }

    function closeWindow(id: string) {
        setWindows(prevWindows => prevWindows.filter(w => w.id !== id));
    }

  return (
      <div className="w-screen h-screen overflow-hidden">
          <div className="flex items-center justify-center absolute w-full h-full">
              <div className="bg-black w-screen h-screen absolute z-100 flex text-center justify-center items-center tvOffFX" style={{display: terminalClass.current.powerState ? "none" : "flex"}}>
                  <p className="text-orange-500 blur-[0.75px] fadeInFX">It is now safe to turn off the computer.</p>
              </div>
          </div>
          <img src={background} alt="background" className="absolute w-full h-full object-cover"/>
          <div className="w-full h-full">
              <div className="w-full h-full absolute pointer-events-none">
                  <div className="w-full h-full grid-cols-10 grid-rows-10 p-2 pointer-events-auto">

                    {getFile(terminalClass.current.fs, "/home/guest/Desktop")?.children?.map((file) => {
                        
                        if (file.type == "link") {
                            const fileJson = JSON.parse(file.content ? file.content : "")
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

                                    const path = getPath(terminalClass.current.fs, file);
                                    if (!path) return;

                                    const newWindow = {id: Math.random().toString(36).slice(2), title: "Files", width: 600, height: 400, content: () => FileBrowserWindow(terminalClass.current, path), icon: FolderIcon, position: {x: window.innerWidth/2 - 300, y: window.innerHeight/2 - 200}};

                                    setWindows((prevWindows) => [...prevWindows, newWindow])
                                    console.log(newWindow)

                                }}>
                                    <img src={FolderIcon} alt="" width="48" />
                                    <span>{file.name}</span>
                                </button>
                            )
                        }

                        if (file.type == "file") {
                            return (
                                <button className="flex flex-col items-center justify-start w-24 shrink-0 rounded p-2 hover:outline hover:outline-blue-600 hover:bg-blue-300/50">
                                    <img src={FileIcon} alt="" className="size-12 object-contain shrink-0" />
                                    <span className="w-full text-center text-sm wrap-anywhere">
                                        {file.name}
                                    </span>
                                </button>
                            )
                        }
                        
                        
                        return (
                            <div className='flex flex-col items-center justify-center w-fit rounded p-2 hover:outline hover:outline-blue-600 hover:bg-blue-300/50 '>
                                <img src="" alt="" width="48" />
                                <span>{file.name}</span>
                            </div>
                        )
                    })}
                  </div>
              </div>
              <div className="w-screen h-screen absolute overflow-hidden pointer-events-none">
                  {windows.map((w) => {
                      const Component = w.content;

                      return(<Window key={w.id} id={w.id} title={w.title} width1={w.width} height1={w.height} raiseToTop={raiseToTop} icon={w.icon} initPosition={w.position ? w.position : {x:100, y:100}} close={closeWindow}>{Component ? <Component terminalClass={terminalClass.current} /> : <p>Empty window</p>}</Window>);

                  })}
              </div>
              <div className="w-full h-full absolute flex flex-col items-center justify-end pointer-events-none">
                  <div className="w-full flex flex-row justify-between items-end px-1">
                      <div>
                          <div className="outline-2 outline-[#E0E0E0] bg-white rounded p-2 mb-1 w-80 h-96" style={{display: startMenuOpen ? 'block' : 'none'}}>
                              <h2 className="text-2xl">Hi there,</h2>
                              <p className="text-[10px] text-[#2F2F2F] mt-1">Launchpad</p>
                              <div className="grid grid-rows-2 grid-cols-3 gap-1 w-full h-36 pt-3">
                                  <button className="rounded bg-[#F5F5F5] flex justify-center items-center flex-col">
                                      <img src={InformationIcon} width={32} height={32} alt=""/>
                                      <span className="text-[8px] mt-1 text-[#2F2F2F]">About</span>
                                  </button>
                                  <button className="rounded bg-[#F5F5F5] flex justify-center items-center flex-col">
                                      <img src={TerminalIcon} width={32} height={32} alt=""/>
                                      <span className="text-[8px] mt-1 text-[#2F2F2F]">Terminal</span>
                                  </button>
                                  <button className="rounded bg-[#F5F5F5] flex justify-center items-center flex-col">
                                      <img src={GithubIcon} width={32} height={32} alt=""/>
                                      <span className="text-[8px] mt-1 text-[#2F2F2F]">My Github</span>
                                  </button>


                              </div>
                          </div>
                      </div>

                      <div className="flex flex-col items-center justify-end gap-0.5 pointer-events-auto">
                          <div className="outline-2 outline-[#E0E0E0] bg-white rounded mb-1 w-56 h-14 px-3.5 py-3 flex-row justify-between items-center pointer-events-auto" style={{display: systemPanelOpen ? 'flex' : 'none'}}>
                              <div className="w-full rounded-full bg-linear-to-r from-[#30879F] to-[#21DD76] h-7 px-2 flex flex-row items-center">
                                  <BatteryCharging width={18} className="text-white"/>
                                  <span className="text-white text-xs font-semibold ml-1"> 100%</span>
                              </div>
                          </div>
                          <div className="outline-2 outline-[#E0E0E0] bg-white rounded mb-1 w-56 h-14 px-3.5 py-3 flex-row justify-between items-center" style={{display: systemPanelOpen ? 'flex' : 'none'}}>
                              <input type="range" name="" id=""/>
                          </div>
                          <div className="outline-2 outline-[#E0E0E0] bg-white rounded mb-1 w-56 h-14 px-3.5 py-3 flex-row justify-between items-center" style={{display: systemPanelOpen ? 'flex' : 'none'}}>
                              <div className="flex flex-col gap-0">
                                  <h2 className="text-lg leading-none">Connected</h2>
                                  <span className="text-[10px] text-[#2F2F2F] -mt-1">85.0.8.196</span>
                              </div>

                              <div className="flex flex-row gap-1 items-center justify-end">
                                  <Globe width={18} />
                                  <span className="text-[10px]">World Wide <br/> Web</span>
                              </div>

                          </div>

                      </div>
                  </div>

                  <div className="w-full h-9 bg-white border-t-2 border-[#E0E0E0] flex justify-between items-center px-2 pointer-events-auto">
                      <button className="p-1 hover:bg-gray-200 rounded cursor-pointer" onClick={() => {
                          setStartMenuOpen(!startMenuOpen);
                      }}>
                          <Sparkles fill="#000" size={16}/>
                      </button>
                      <div className="flex flex-row gap-2 text-[10px] items-center">
                          <button className="flex flex-row gap-1 hover:bg-gray-100 rounded cursor-pointer px-1 h-fit" onClick={() => {
                              setSystemPanelOpen(!systemPanelOpen);
                          }}>
                              <BatteryFull width={16}/>
                              <Globe width={14}/>
                              <Volume2 width={16}/>
                          </button>
                          <div className="w-px my-1 bg-[#E0E0E0] self-stretch h-full"></div>
                          <div className="text-[10px] text-right">
                              { new Date().toLocaleTimeString( 'en-US', { hour: 'numeric', minute: 'numeric', hour12: false })}<br/>
                              { new Date().toLocaleDateString( 'en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                          </div>
                      </div>
                  </div>



              </div>
          </div>
      </div>
  )
}

export default App
