
export const POLL_CONFIG = {
  p1: {
    options : [
      { id: "a", key:"A", label: "Tea", img: "/assets/polls/p1/A.png" },
      { id: "b", key:"B", label: "Kintsugi", img: "/assets/polls/p1/B.png" },
      { id: "c", key:"C", label: "Jar", img: "/assets/polls/p1/C.png" },
      { id: "d", key:"D", label: "Pen", img: "/assets/polls/p1/D.png" },
    ]
  },

  // p2 depends on selectedSet from Firestore
  p2: {
    A: {
      title:"Tea-Time - Mindfulness",
      options: [
        { id: "a", key:"A1", archetype:"Overthinker", text:"Mira, my thoughts keep looping even when I want to relax. How do I make my brain slow down? "},
        { id: "b", key:"A2", archetype:"Shy", text:""},
        { id: "c", key:"A3", archetype:"Playful", text:""},
        { id: "d", key:"A4", archetype: "Calm", text:""}
      ]
    },
    // A: ["A1", "A2", "A3", "A4"],
    // B: ["B1", "B2", "B3", "B4"],
    // C: ["C1", "C2", "C3", "C4"],
    // D: ["D1", "D2", "D3", "D4"]
    B: {
      title:"Kintsugi - Healing", 
      options : [
        { id: "a", key:"B1", text:""}, 
        { id: "b", key:"B2", text:""}, 
        { id: "c", key:"B3", text:""}, 
        { id: "d", key:"B4", text:""}, 
      ]
    },
    C: {
      title:"Jar - Emotions", 
      options : [
        { id: "a", key:"C1",  text:""}, 
        { id: "b", key:"C2",  text:""}, 
        { id: "c", key:"C3",  text:""}, 
        { id: "d", key:"C4",  text:""}, 
      ]
    },
    D: {
      title:"Pen - Expression", 
      options : [
        { id: "a", key:"D1",  text:""}, 
        { id: "b", key:"D2",  text:""}, 
        { id: "c", key:"D3",  text:""}, 
        { id: "d", key:"D4",  text:""}, 
      ]
    },
  },

  p3: {
    A1: [
      { id: "a", key:"A1D", text:""}, 
      { id: "b", key:"A1T", text:""},
      { id: "c", key:"A1P", text:""}, 
      { id: "d", key:"A1W", text:""}
    ],

    A2: [
      { id: "a", key:"A2D", text:""},
      { id: "b", key:"A2T", text:""},
      { id: "c", key:"A2P", text:""},
      { id: "d", key:"A2W", text:""},
    ],

    
    A3: [
      { id: "a", key:"A3D", text:""},
      { id: "b", key:"A3T", text:""},
      { id: "c", key:"A3P", text:""},
      { id: "d", key:"A3W", text:""},
    ],
    A4: [
      { id: "a", key:"A4D", text:""},
      { id: "b", key:"A4T", text:""},
      { id: "c", key:"A4P", text:""},
      { id: "d", key:"A4W", text:""},
    ],

    B1: [
      { id: "a", key:"B1D", text:""},
      { id: "b", key:"B1T", text:""},
      { id: "c", key:"B1P", text:""},
      { id: "d", key:"B1W", text:""},
    ],
    B2: [
      { id: "a", key:"B2D", text:""},
      { id: "b", key:"B2T", text:""},
      { id: "c", key:"B2P", text:""},
      { id: "d", key:"B2W", text:""},
    ],
    B3: [
      { id: "a", key:"B3D", text:""},
      { id: "b", key:"B3T", text:""},
      { id: "c", key:"B3P", text:""},
      { id: "d", key:"B3W", text:""},
    ],
    B4: [
      { id: "a", key:"B4D", text:""},
      { id: "b", key:"B4T", text:""},
      { id: "c", key:"B4P", text:""},
      { id: "d", key:"B4W", text:""},
    ],
    C1: [
      { id: "a", key:"C1D", text:""},
      { id: "b", key:"C1T", text:""},
      { id: "c", key:"C1P", text:""},
      { id: "d", key:"C1W", text:""},
    ],
    C2: [
      { id: "a", key:"C2D", text:""},
      { id: "b", key:"C2T", text:""},
      { id: "c", key:"C2P", text:""},
      { id: "d", key:"C2W", text:""},
    ],
    C3: [
      { id: "a", key:"C3D", text:""},
      { id: "b", key:"C3T", text:""},
      { id: "c", key:"C3P", text:""},
      { id: "d", key:"C3W", text:""},
    ],
    C4: [
      { id: "a", key:"C4D", text:""},
      { id: "b", key:"C4T", text:""},
      { id: "c", key:"C4P", text:""},
      { id: "d", key:"C4W", text:""},
    ],
    D1: [
      { id: "a", key:"D1D", text:""},
      { id: "b", key:"D1T", text:""},
      { id: "c", key:"D1P", text:""},
      { id: "d", key:"D1W", text:""},
    ],
    D2: [
      { id: "a", key:"D2D", text:""},
      { id: "b", key:"D2T", text:""},
      { id: "c", key:"D2P", text:""},
      { id: "d", key:"D2W", text:""},
    ],
    D3: [
      { id: "a", key:"D3D", text:""},
      { id: "b", key:"D3T", text:""},
      { id: "c", key:"D3P", text:""},
      { id: "d", key:"D3W", text:""},
    ],
    D4: [
      { id: "a", key:"D4D", text:""},
      { id: "b", key:"D4T", text:""},
      { id: "c", key:"D4P", text:""},
      { id: "d", key:"D4W", text:""},
    ],
  },
  p4: {

  A1: [
    { id: "a", key: "A1", text:"" },
    { id: "b", key: "A2", text:"" },
    { id: "c", key: "A3", text:"" },
    { id: "d", key: "A4", text:""}
  ],

  A2: [
    { id: "a", key: "A1", text:"" },
    { id: "b", key: "A2", text:""},
    { id: "c", key: "A3", text:"" },
    { id: "d", key: "A4", text:"" }
  ],

  A3: [
    { id: "a", key: "A1", text:"" },
    { id: "b", key: "A2", text:"" },
    { id: "c", key: "A3", text:"" },
    { id: "d", key: "A4", text:"" }
  ],

  A4: [
    { id: "a", key: "A1", text:"" },
    { id: "b", key: "A2", text:"" },
    { id: "c", key: "A3", text:""},
    { id: "d", key: "A4", text:"" }
  ],

  B1: [
    { id: "a", key: "B1", text:"" },
    { id: "b", key: "B2", text:"" },
    { id: "c", key: "B3", text:"" },
    { id: "d", key: "B4", text:"" }
  ],

  B2: [
    { id: "a", key: "B1", text:"" },
    { id: "b", key: "B2", text:"" },
    { id: "c", key: "B3", text:"" },
    { id: "d", key: "B4", text:"" }
  ],
}
   
};