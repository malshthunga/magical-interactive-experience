
export const POLL_CONFIG = {
  p1: {
    options : [
      { id: "a", label: "Tea", img: "/assets/poll/P1/A.png" },
      { id: "b", label: "Kintsugi", img: "/assets/poll/P1/B.png" },
      { id: "c", label: "Jar", img: "/assets/poll/P1/C.png" },
      { id: "d", label: "Pen", img: "/assets/poll/P1/D.png" },
    ]
  },

  // p2 depends on selectedSet from Firestore
  p2: {
    Tea: {
      title:"Tea-Time - Mindfulness",
      options: [
        { id: "a1", text: "Overthinking question..." },
        { id: "a2", text: "Shy question..." },
        { id: "a3", text: "Playful question..." },
      ]
    },

    Kintsugi: {
      title:"Healing Journey",
        options: [
        { id: "b1", text: "Healing question..." },
        { id: "b2", text: "Growth question..." },
      ]
    },

    Jar: [
      { id: "c1", text: "Memory question..." },
    ],

    Pen: [
      { id: "d1", text: "Expression question..." },
    ],
  },

  // p3 depends on poll2 winner
  p3: {
    a1: ["A1D", "A1T", "A1P", "A1W"],
    b1: ["B1D", "B1T", "B1P", "B1W"],
    c1: ["C1D", "C1T", "C1P", "C1W"],
    d1: ["D1D", "D1T", "D1P", "D1W"],
  },

  // p4 depends on poll3 winner
  p4: {
    A1D: ["Ending1", "Ending2"],
    B1D: ["Ending3", "Ending4"],
  },
};