const videoPage = {
  name: "video",
  description: "Please watch the video below and answer the following questions.",
  elements: [
    {
      type: "image",
      name: "introVideo",
      imageLink: "familyvideo.mp4",
      contentMode: "video",
      imageWidth: 640,
      imageHeight: 360
    }
  ]
};

const condition = Math.random() < 0.5 ? 1 : 2;

const openEndedPages = [
  {
    name: "OpenEnded1",
    elements: [
      { type: "comment", name: "People", title: "Describe who appeared in the video.", isRequired: true }
    ]
  },
  {
    name: "OpenEnded2",
    elements: [
      { type: "comment", name: "Dress", title: "Describe what the people in the video were wearing." }
    ]
  },
  {
    name: "OpenEnded3",
    elements: [
      { type: "comment", name: "Event", title: "Describe what happened in the video." }
    ]
  }
];

const multipleChoicePages = [
  {
    name: "MultipleChoice1",
    elements: [
      {
        type: "imagepicker",
        name: "appearance",
        title: "Who was in the video?",
        multiSelect: true,
        showLabel: true,
        visibleIf: "{noneAppearance} empty",
        choices: [
          { value: "A", text: "A", imageLink: "persona1.png" },
          { value: "B", text: "B", imageLink: "persona2.png" },
          { value: "C", text: "C", imageLink: "persona3.png" },
          { value: "D", text: "D", imageLink: "persona4.png" }
        ]
      },
      { type: "checkbox", name: "noneAppearance", titleLocation: "hidden", choices: ["None of the above"] }
    ]
  },
  {
    name: "MultipleChoice2",
    elements: [
      {
        type: "imagepicker",
        name: "shirt",
        title: "What was the man wearing?",
        multiSelect: true,
        showLabel: true,
        visibleIf: "{noneShirt} empty",
        choices: [
          { value: "A", text: "A", imageLink: "shirt1.png" },
          { value: "B", text: "B", imageLink: "shirt2.png" },
          { value: "C", text: "C", imageLink: "shirt3.png" },
          { value: "D", text: "D", imageLink: "shirt4.png" }
        ]
      },
      { type: "checkbox", name: "noneShirt", titleLocation: "hidden", choices: ["None of the above"] }
    ]
  },
  {
    name: "MultipleChoice3",
    elements: [
      {
        type: "imagepicker",
        name: "event",
        title: "What was happening in the video?",
        multiSelect: true,
        showLabel: true,
        visibleIf: "{noneEvent} empty",
        choices: [
          { value: "A theatre performance", text: "A theatre performance", imageLink: "event1.png" },
          { value: "A family movie night", text: "A family movie night", imageLink: "event2.png" },
          { value: "A child was put to bed", text: "A child was put to bed", imageLink: "event3.png" },
          { value: "Children played with toys", text: "Children played with toys", imageLink: "event4.png" }
        ]
      },
      { type: "checkbox", name: "noneEvent", titleLocation: "hidden", choices: ["None of the above"] }
    ]
  }
];

const confidencePage = {
  name: "nps-page",
  elements: [
    {
      type: "rating",
      name: "nps-score",
      title: "How confident are you in your answers?",
      rateCount: 7,
      rateMin: 1,
      rateMid: 4,
      rateMax: 7,
      displayMode: "dropdown",
      minRateDescription: "Not confident at all",
      midRateDescription: "Somewhat confident",
      maxRateDescription: "Very confident"
    }
  ]
};

const middlePages = condition === 1
  ? [...multipleChoicePages, ...openEndedPages]
  : [...openEndedPages, ...multipleChoicePages];

const surveyJson = {
  title: "Memory Recall Test System",
  showProgressBar: "top",
  pages: [videoPage, ...middlePages, confidencePage]
};

const survey = new Survey.Model(surveyJson);

survey.setValue("condition", condition);
survey.setValue("conditionLabel", condition === 1 ? "MC_then_OpenEnded" : "OpenEnded_then_MC");

survey.onComplete.add((sender) => {
  localStorage.setItem("answers", JSON.stringify(sender.data));
  const blob = new Blob([JSON.stringify(sender.data, null, 2)], { type: "application/json" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = "answers.json";
  link.click();
  URL.revokeObjectURL(link.href);
});

document.addEventListener("DOMContentLoaded", () => {
  survey.render(document.getElementById("surveyContainer"));
}); 
