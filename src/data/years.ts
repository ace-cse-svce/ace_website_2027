const PAST = "/events/completed/";

/** One entry for each year in the archive. `count` is written here so Home does not load the archive; a test checks it. */
export const years: { name: string; count: number; text: string; photo: string; alt: string; events: [name: string, to: string][] }[] = [
  {
    name: "2017-18", count: 13, text: "A 24-hour hackathon called InheritanceHack, and talks on IoT, data and virtual reality.",
    photo: "/events/completed/2017-18/2017-18-vr-ar-eco-system-guest-lecture.jpg", alt: "The speaker at the VR and AR lecture, beside a slide",
    events: [["Interrupt'17", "/events/interrupt/17"], ["InheritanceHack", `${PAST}2017-18-inheritancehack`]],
  },
  {
    name: "2018-19", count: 8, text: "Seventy students learned Git in one workshop, and all first years took part in the Codemon coding contest.",
    photo: "/events/completed/2018-19/2018-19-womens-day.jpg", alt: "Students listening to a talk on Women's Day",
    events: [["Codemon", `${PAST}2018-19-codemon`], ["Git Workshop", `${PAST}2018-19-git-workshop`]],
  },
  {
    name: "2019-20", count: 19, text: "The first Hackerrupt. 74 teams signed up and 20 were chosen for 24 hours of building.",
    photo: "/events/completed/2019-20/2019-20-game-of-tags.jpg", alt: "Students around a laptop at Game of Tags",
    events: [["Hackerrupt'20", `${PAST}2019-20-hackerrupt-20`], ["Interrupt'19", "/events/interrupt/19"]],
  },
  {
    name: "2020-21", count: 20, text: "The year we met on screens. Interrupt'21 ran on Google Meet, and this website went live.",
    photo: "/events/completed/2020-21/2020-21-k-ode.jpg", alt: "A round of the K.ODE coding battle, held online",
    events: [["Interrupt'21", "/events/interrupt/21"], ["Website launch", `${PAST}2020-21-website-launch-event`]],
  },
  {
    name: "2021-22", count: 3, text: "Three events on record. Alumni came back to give both lectures.",
    photo: "/events/completed/2021-22/2021-22-data-analytics-lecture.jpg", alt: "Students and the speaker after the data analytics lecture",
    events: [["Introduction to Data Analytics", `${PAST}2021-22-data-analytics-lecture`], ["Womania 2022", `${PAST}2021-22-womania`]],
  },
  {
    name: "2022-23", count: 15, text: "684 people took part in Interrupt'23, and 52 teams signed up for Hackerrupt'22.",
    photo: "/events/completed/2022-23/2022-23-hackerrupt-22.jpg", alt: "Winners holding their cheque at Hackerrupt'22",
    events: [["Interrupt'23", "/events/interrupt/23"], ["Hackerrupt'22", `${PAST}2022-23-hackerrupt-22`]],
  },
  {
    name: "2023-24", count: 23, text: "Our busiest year on record. The Virtual Ideathon alone drew over 200 entries from across India.",
    photo: "/events/completed/2023-24/2023-24-ar-vr-workshop.jpg", alt: "A student trying a VR headset at the AR and VR workshop",
    events: [["Hackerrupt'24", `${PAST}2023-24-hackerrupt-24`], ["Virtual Ideathon", `${PAST}2023-24-virtual-ideathon`]],
  },
  {
    name: "2024-25", count: 15, text: "Interrupt'25 took 520 registrations for nine events in a single day.",
    photo: "/events/completed/2024-25/2024-25-women-who-pitch.jpg", alt: "Two students presenting at Women Who Pitch",
    events: [["Interrupt'25", "/events/interrupt/25"], ["Women Who Pitch", `${PAST}2024-25-women-who-pitch`]],
  },
];
