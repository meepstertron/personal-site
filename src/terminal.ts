import TextEditorWindow from "./components/windows/texteditor.tsx";

interface VFile {
    name: string;
    content?: string; // NOT VALID IF FOLDER
    type: "folder" | "file" | "link";
    children?: VFile[];
}

export function getFile(fs: VFile, path: string) {
    let splitPath = path.split("/");
    let currentFile = fs;
    for (let i = 0; i < splitPath.length; i++) {
        if (splitPath[i] === "") continue;
        if (currentFile.type !== "folder") return null;
        let next = currentFile.children?.find(f => f.name === splitPath[i]);
        if (!next) return null;
        currentFile = next;
    }
    return currentFile;
}

export function getPath(root: VFile, target: VFile): string | null {
    if (root === target) return root.name === "" ? "/" : root.name;

    if (root.type === "folder" && root.children) {
        for (const child of root.children) {
            const subPath = getPath(child, target);
            if (subPath !== null) {
                const prefix = root.name === "" ? "" : `/${root.name}`;
                return `${prefix}/${subPath}`.replace("//", "/");
            }
        }
    }

    return null;
}


export function makeFile(fs: VFile, path: string, content: string, type: "folder" | "file" | "link" ) {
    const parts = path.split("/").filter(Boolean);
    if (parts.length === 0) return false;

    let current: VFile = fs;

    // Traverse parent directories
    for (let i = 0; i < parts.length - 1; i++) {
        if (current.type !== "folder") return false;
        current.children ??= [];

        let next = current.children.find((f) => f.name === parts[i]);
        if (!next) {
            next = {
                name: parts[i],
                type: "folder",
                children: [],
            };
            current.children.push(next);
        } else if (next.type !== "folder") {
            // A file is blocking the folder path
            return false;
        }

        current = next;
    }

    if (current.type !== "folder") return false;
    current.children ??= [];

    const targetName = parts[parts.length - 1];
    const existing = current.children.find((f) => f.name === targetName);
    if (existing) return false;

    const newNode: VFile =
        type === "folder"
            ? { name: targetName, type: "folder", children: [] }
            : { name: targetName, type: type, content };

    current.children.push(newNode);
    return true;
}

export default class Terminal {
    fs: VFile = {
        name: "",
        type: "folder",
        children: [
        ]
    };
    pwd: string = "/";
    history: string[] = [
        "▄▖▗        ▌▄▖▄▖\n",
        "▚ ▜▘▛▘▀▌▛▌▛▌▌▌▚ \n",
        "▄▌▐▖▌ █▌▌▌▙▌▙▌▄▌\n",
        "v1.0.0-web\n",
        "                "
    ];
    user: string = "guest";
    hostname: string = "strandos";
    windows: void;
    setWindows: void;
    powerState: boolean = true; //on

    constructor() {
        this.fs.children.push({
            name: "home",
            type: "folder",
            children: [
                {
                    name: "guest",
                    type: "folder",
                    children: [
                        {
                            name: "Desktop",
                            type: "folder",
                            children: [
                                {
                                    name: "Hackclub",
                                    content: '{"redir": "https://hackclub.com","icon": "https://assets.hackclub.com/icon-rounded.svg"}',
                                    type: "link"
                                },
                                {
                                    name: "Github",
                                    content: '{"redir": "https://github.com/meepstertron","icon": "https://cdn.jsdelivr.net/gh/glincker/thesvg@main/public/icons/github/default.svg"}',
                                    type: "link"
                                },
                                {
                                    name: "Projects",
                                    type: "folder",
                                    children: [
                                        {
                                            name: "StrandOS",
                                            type: "folder",
                                            children: [
                                                {
                                                    name: "Github Repo",
                                                    type:"link",
                                                    content:"{\"redir\": \"https://github.com/hexagonicalhq/strand\",\"icon\": \"https://cdn.jsdelivr.net/gh/glincker/thesvg@main/public/icons/github/default.svg\"}"
                                                },
                                                {
                                                    name: "about.txt",
                                                    type: "file",
                                                    content: "Strand OS is a hobby project of mine, while its named like distro (marketing!11!!!) it is actually a simple Desktop environment i have done for my Grade Ten project as a part of my high school graduation. \n It is currently VERY unfinished and cannot be reliably used."
                                                },
                                                {
                                                    name: "Downloads",
                                                    type: "link",
                                                    content: ""
                                                },
                                                {
                                                    name: "screenshot.png",
                                                    type: "file",
                                                    content: '{"image":"https://github.com/hexagonicalhq/strand/raw/master/Screenshot_20261108_224352.png"}'
                                                }
                                            ]
                                        },
                                        {
                                            name: "unifiedCurrency",
                                            type: "folder",
                                            children: [
                                                {
                                                    name: "Github Repo",
                                                    type:"link",
                                                    content:"{\"redir\": \"https://github.com/meepstertron/unifiedCurrency\",\"icon\": \"https://cdn.jsdelivr.net/gh/glincker/thesvg@main/public/icons/github/default.svg\"}"
                                                },
                                            ]
                                        }
                                    ]
                                },
                                {
                                    name: "todo Q4 2027.md",
                                    type: "file",
                                    content: "- Finish StrandOS? \n" +
                                        "- Attend a hackathon (or multiple)"
                                }
                            ]
                        }
                    ]
                },
                {
                    name: "jan",
                    type: "folder",
                    children: [
                        {
                            name: "Desktop",
                            type: "folder",
                        },
                        {
                            name: "Downloads",
                            type: "folder",
                            children: [
                                {
                                    name: "manifesto.txt",
                                    type: "file",
                                    content: "meow :3"
                                }
                            ]
                        },
                        {
                            name: "Pictures",
                            type: "folder",
                            children: [
                                {
                                    name: "screenshots",
                                    type: "folder",
                                    children: []
                                },
                                {
                                    name: "doodle.png",
                                    type: "file",
                                    content: '{"type": "image", "image": "/doodle.png"}'
                                }
                            ]
                        }
                    ]
                }
            ]
        })

        this.fs.children.push({
            name: "etc",
            type: "folder",
            children: [
                {
                    name: "hostname",
                    type: "file",
                    content: "strandos"
                },
            ]
        })

        this.pwd = "/home/guest";

        this.hostname = getFile(this.fs, "/etc/hostname")?.content ?? "unknown";
    }

    getHistory() {
        return this.history;
    }

    execute(command: string) {

        this.history.push("$ "+command);
        this.history.push("");

        let args = command.split(" ");

        switch (args[0]) {
            case "cd": {
                const path = args[1];
                if (!path || path === ".") return;

                const joined = path.startsWith("/")
                    ? path
                    : (this.pwd === "/" ? "" : this.pwd) + "/" + path;

                const resolved: string[] = [];
                for (const part of joined.split("/")) {
                    if (part === "" || part === ".") continue;
                    if (part === "..") resolved.pop();
                    else resolved.push(part);
                }
                const normalized = "/" + resolved.join("/");

                const dir = getFile(this.fs, normalized);
                if (!dir || dir.type !== "folder") {
                    this.history.push(`cd: ${path}: No such file or directory`);
                    return;
                }
                this.pwd = normalized;

                break;
            }
            case "clear":
                this.history = [];
                break;
            case "ls":
                {
                let dir = getFile(this.fs, this.pwd);
                if (dir?.type === "folder") {
                    this.history.push((dir.children ?? []).map(f => f.name).join(" "));
                } else {
                    this.history.push(`ls: cannot access '${this.pwd}'`);
                }
                return; }

            case "cat": {
                let file = getFile(this.fs, args[1]);
                if (file?.type === "file") {
                    this.history.push(file.content ?? "");
                } else {
                    this.history.push(`cat: ${args[1]}: No such file or directory`);
                    return;
                }
                return;
            }

            case "mkdir": {
                const path = args[1];
                if (!path || path === ".") return;

                const joined = path.startsWith("/")
                    ? path
                    : (this.pwd === "/" ? "" : this.pwd) + "/" + path;

                const resolved: string[] = [];
                for (const part of joined.split("/")) {
                    if (part === "" || part === ".") continue;
                    if (part === "..") resolved.pop();
                    else resolved.push(part);
                }
                const normalized = "/" + resolved.join("/");

                const parts = normalized.split("/");

                for (let i = 0; i < parts.length; i++) {
                    const current = parts.slice(0, i + 1).join("/") || "/";
                    const dir = getFile(this.fs, current);
                    if (!dir) {
                        makeFile(this.fs, current, "", "folder");
                    } else if (dir.type !== "folder") {
                        this.history.push(`mkdir: ${normalized}: File exists`);
                    }

                }





                return;
            }
            case "touch": {
                const path = args[1];
                if (!path || path === ".") return;

                const joined = path.startsWith("/")
                    ? path
                    : (this.pwd === "/" ? "" : this.pwd) + "/" + path;

                const resolved: string[] = [];
                for (const part of joined.split("/")) {
                    if (part === "" || part === ".") continue;
                    if (part === "..") resolved.pop();
                    else resolved.push(part);
                }
                const normalized = "/" + resolved.join("/");

                if (getFile(this.fs, normalized)) {
                    this.history.push(`touch: ${normalized}: File exists`);
                    return;
                }

                makeFile(this.fs, normalized, "", "file");

                return;
            }

            case "edit": {
                const path = args[1];
                if (!path || path === ".") return;

                const joined = path.startsWith("/")
                    ? path
                    : (this.pwd === "/" ? "" : this.pwd) + "/" + path;

                const resolved: string[] = [];
                for (const part of joined.split("/")) {
                    if (part === "" || part === ".") continue;
                    if (part === "..") resolved.pop();
                    else resolved.push(part);
                }
                const normalized = "/" + resolved.join("/");

                const newWindow = {id: Math.random().toString(36).slice(2), title: "Files", width: 600, height: 400, content: () => TextEditorWindow(this, normalized), icon: "", position: {x: window.innerWidth/2 - 300, y: window.innerHeight/2 - 200}};

                this.setWindows((prevWindows) => [...prevWindows, newWindow])
                console.log(newWindow)
                return;
            }

            case "mklink": {
                const path = args[1];
                if (!path || path === ".") return;

                const joined = path.startsWith("/")
                    ? path
                    : (this.pwd === "/" ? "" : this.pwd) + "/" + path;

                const resolved: string[] = [];
                for (const part of joined.split("/")) {
                    if (part === "" || part === ".") continue;
                    if (part === "..") resolved.pop();
                    else resolved.push(part);
                }
                const normalized = "/" + resolved.join("/");

                const parts = normalized.split("/");

                for (let i = 0; i < parts.length; i++) {
                    const current = parts.slice(0, i + 1).join("/") || "/";
                    const dir = getFile(this.fs, current);
                    if (!dir) {
                        makeFile(this.fs, current, "", "link");
                    } else if (dir.type !== "link") {
                        this.history.push(`mklink: ${normalized}: File exists`);
                    }

                }
                return;
            }

            case "move": {
                const path = args[1];
                if (!path || path === ".") return;

                const joined = path.startsWith("/")
                    ? path
                    : (this.pwd === "/" ? "" : this.pwd) + "/" + path;

                const resolved: string[] = [];
                for (const part of joined.split("/")) {
                    if (part === "" || part === ".") continue;
                    if (part === "..") resolved.pop();
                    else resolved.push(part);
                }
                const normalized = "/" + resolved.join("/");

                const path2 = args[1];
                if (!path2 || path2 === ".") return;

                const joined2 = path2.startsWith("/")
                    ? path2
                    : (this.pwd === "/" ? "" : this.pwd) + "/" + path2;

                const resolved2: string[] = [];
                for (const part of joined2.split("/")) {
                    if (part === "" || part === ".") continue;
                    if (part === "..") resolved2.pop();
                    else resolved2.push(part);
                }
                const normalized2 = "/" + resolved2.join("/");

                const file = getFile(this.fs, normalized); // source
                if (!file) {
                    this.history.push(`move: ${normalized}: doesnt exist`);
                    return;
                }

                makeFile(this.fs, normalized2+file.name, file.content, file.type);

                return;

            }

            case "shutdown": {
                this.history.push("Goodbye!")
                this.powerState = false;

                return;
            }

            default:
                this.history.push(`command not found: ${args[0]}`);

        }


    }
}