export interface SideBarItemType {
  name: string,
  icon: string,
  active: boolean,
  links: {
    name: string,
    href: string
  }[]
}
export const sideBarItems: SideBarItemType[] = [
  {
    name: "Content Uploaded",
    icon: "folder_check",
    active: false,
    links: [
      {
        name: "Video",
        href: "/video"
      },
      {
        name: "Audio",
        href: "/audio"
      },
      {
        name: "Images",
        href: "/images"
      }
    ]
  },
  {
    name: "General Content",
    icon: "contract_edit",
    active: false,
    links: [

      {
        name: "content 1",
        href: "/conent1"
      },
      {
        name: "content 2",
        href: "/conent2"
      },
      {
        name: "content 3",
        href: "/conent 3"
      },
    ]
  },
  {
    name: "Eifiix",
    icon: "video_camera_back",
    active: false,
    links: [

      {
        name: "Eifiix 1",
        href: "/eifiix1"
      },
      {
        name: "Eifiix 2",
        href: "/eifiix2"
      },
      {
        name: "Eifiix 3",
        href: "/eifiix3"
      },
    ]
  },
  {
    name: "Solor Voice",
    icon: "voicemail",
    active: false,
    links: [

      {
        name: "Voice 1",
        href: "/voice1"
      },
      {
        name: "Voice 2",
        href: "/voice2"
      },

    ]
  },
  {
    name: "Workshop",
    icon: "emoji_objects",
    active: false,
    links: [
      {
        name: "Workshop 1",
        href: "/workshop1"
      },
    ]
  },


]