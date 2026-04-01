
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
        { id: "a", key: "A1", archetype: "Skeptic", label: "Dewdrop", text: "Mira, how is mindfulness not just pretending problems aren’t there?" },
        { id: "b", key: "A2", archetype: "Curious", label: "Whimsy", text: "Mira, if mindfulness is like having tea, what happens if I get distracted or mess it up?" },
        { id: "c", key: "A3", archetype: "Shy", label: "Twinkle", text: "Mira, is it okay if being quiet is how I feel calm, even if other people don’t get it?" },
        { id: "d", key: "A4", archetype: "Overthinker", label: "Pebble", text: "Mira, my thoughts keep looping even when I want to relax. How do I make my brain slow down?" }
      ]
    },

    B: {
      title:"Kintsugi - Healing",
      options: [
        { id: "a", key: "B1", archetype: "Skeptic", label: "Dewdrop", text: "Mira, is turning pain into something good actually real, or just something people say?" },
        { id: "b", key: "B2", archetype: "Curious", label: "Whimsy", text: "Mira, if cracks make things more beautiful, does that mean everyone has them, even you?" },
        { id: "c", key: "B3", archetype: "Shy", label: "Twinkle", text: "Mira, what if I don’t want people to see the parts of me that feel broken?" },
        { id: "d", key: "B4", archetype: "Overthinker", label: "Pebble", text: "Mira, I can’t stop thinking about my mistakes. How do I stop hating myself for them?" }
      ]
    },

    C: {
      title:"Jar - Emotions",
      options: [
        { id: "a", key: "C1", archetype: "Skeptic", label: "Dewdrop", text: "Mira, isn’t putting emotions in a jar just avoiding them?" },
        { id: "b", key: "C2", archetype: "Curious", label: "Whimsy", text: "Mira, if I put my feelings in a jar, how do I know when it’s okay to open it again?" },
        { id: "c", key: "C3", archetype: "Shy", label: "Twinkle", text: "Mira, what if I don’t know how to explain my feelings out loud?" },
        { id: "d", key: "C4", archetype: "Overthinker", label: "Pebble", text: "Mira, how do I stop my emotions from piling up in my head all day?" }
      ]
    },

    D: {
      title:"Pen - Expression",
      options: [
        { id: "a", key: "D1", archetype: "Skeptic", label: "Dewdrop", text: "Mira, how can writing help if my situation stays the same?" },
        { id: "b", key: "D2", archetype: "Curious", label: "Whimsy", text: "Mira, if the pen was magical, what would it help me say first?" },
        { id: "c", key: "D3", archetype: "Shy", label: "Twinkle", text: "Mira, what if writing feels easier than talking. Does that still count?" },
        { id: "d", key: "D4", archetype: "Overthinker", label: "Pebble", text: "Mira, will writing things down actually stop my thoughts from spiralling?" }
      ]
    }

  },

  p3: {

    A1: [
      { id: "a", archetype: "Skeptic", label: "Dewdrop", text: "Maybe mindfulness isn’t about ignoring problems, but noticing them gently." },
      { id: "b", archetype: "Curious",label: "Whimsy", text: "Getting distracted is part of learning." },
      { id: "c", archetype: "Shy",label: "Twinkle", text: " It’s okay to be quiet." },
      { id: "d", archetype: "Overthinker", label:"Pebble", text: " Let’s slow your thoughts down." }
    ],

    B1: [
      { id: "a", archetype: "Skeptic", label: "Dewdrop", text: " Pain doesn’t disappear, but it can change." },
      { id: "b", archetype: "Curious",label: "Whimsy", text: " Cracks can tell a story." },
      { id: "c", archetype: "Shy", label: "Twinkle", text: " You don’t have to show everything." },
      { id: "d", archetype: "Overthinker", label: "Pebble", text: " You are more than your mistakes." }
    ],

    C1: [
      { id: "a", archetype: "Skeptic", label: "Dewdrop", text: " Avoiding feelings makes them louder." },
      { id: "b", archetype: "Curious",label: "Whimsy", text: " Maybe open it slowly." },
      { id: "c", archetype: "Shy", label: "Twinkle", text: " Take your time expressing." },
      { id: "d", archetype: "Overthinker",label: "Pebble", text: " Let’s unpack emotions step by step." }
    ],

    D1: [
      { id: "a", archetype: "Skeptic", text: "Dewdrop", text: " Writing builds understanding." },
      { id: "b", archetype: "Curious",text: "Whimsy", text: "It reveals hidden thoughts." },
      { id: "c", archetype: "Shy", text: "Twinkle", text: " Writing is safe expression." },
      { id: "d", archetype: "Overthinker",text: "Pebble", text: " It helps slow your thoughts." }
    ]

  },
  p4: {

    A: [
      { id: "a", archetype: "Skeptic", text: "Pause and breathe" },
      { id: "b", archetype: "Curious",text: "Focus on one thought" },
      { id: "c", archetype: "Shy",text: "Let thoughts pass" },
      { id: "d", archetype: "Overthinker",text: "Write it down" }
    ],

    B: [
      { id: "a", archetype: "Skeptic", text: "Accept imperfections" },
      { id: "b", archetype: "Curious",text: "Reflect gently" },
      { id: "c", archetype: "Shy",text: "Share when ready" },
      { id: "d", archetype: "Overthinker",text: "Learn and grow" }
    ],

    C: [
      { id: "a", archetype: "Skeptic", text: "Name one feeling" },
      { id: "b", archetype: "Curious",text: "Express safely" },
      { id: "c", archetype: "Shy",text: "Take your time" },
      { id: "d", archetype: "Overthinker", text: "Release gradually" }
    ],

    D: [
      { id: "a", archetype: "Skeptic", text: "Write freely" },
      { id: "b", archetype: "Curious",text: "Start small" },
      { id: "c", archetype: "Shy",text: "Be honest" },
      { id: "d", archetype: "Overthinker",text: "Keep going" }
    ]

  }
   
};