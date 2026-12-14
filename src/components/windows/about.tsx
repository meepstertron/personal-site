import BannerMD from '../../assets/banner_md.png'

export default function AboutWindow() {
    return (
        <div className="px-8 flex flex-col gap-4 pt-4 mb-2">
            <img src={BannerMD} alt="" width="250px"/>
            <p>
                <span>Strand OS<br/></span>
                <span>Version web-[/version/] (Build [/commithash/])<br/></span>
                <span>© Jan Koch. AGPL-3<br/></span>
            </p>
        </div>
    )
}