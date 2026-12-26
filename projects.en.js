'use strict';
const englishGroups=[
 {"name": "Agriculture", "goal": "Help growers and beekeepers know what to check first."},
 {"name": "Biomedicine", "goal": "Explain what drives a model’s score, and support first aid."},
 {"name": "Business automation", "goal": "Cut manual work while keeping every result easy to check."},
 {"name": "Forecasting and computer vision", "goal": "Forecast sales from past orders and find people in images."}
];
const englishProjects={
  "leaf": {
    "role": "Team project",
    "name": "Durian leaf disease detection",
    "approach": "My team fine-tuned ConvNeXt-Tiny to classify photos of durian leaves. The app highlights the image regions that influenced the prediction.",
    "result": "The model identified 2,569 of 2,637 test photos correctly (97.4%), covering leaves, stems and fruit. Growers can compare the highlighted areas with signs on the actual leaf.",
    "limit": "The overall test results do not establish accuracy on leaf photos alone. Further evaluation on leaf photos from new orchards is needed.",
    "question": "Which signs on the leaf influenced the model’s prediction?",
    "domain": "Computer vision",
    "card": {
      "title": "Durian leaf disease detection",
      "goal": "Spot disease in leaf photos and show the signs, so growers can compare.",
      "metric": "97.4%",
      "context": "of test photos recognized correctly"
    }
  },
  "hive": {
    "role": "Team lead",
    "name": "Nghe Tổ · Beehive audio classification",
    "approach": "My team combined logistic regression and random forests using 522 audio features to detect signs that a colony had lost its queen or had yet to accept a new one.",
    "result": "We used data from 4 hives across 2 queen removal trials. After aggregating predictions over 24 hours, AUROC reached 0.81 when we held out each hive in turn for testing. It fell to 0.59 when we held out an entire trial.",
    "limit": "Results varied considerably with the way we split the data. Beekeepers still need to inspect the hives in person.",
    "question": "Can the sound of bees tell us which hive to inspect first?",
    "domain": "Audio analysis",
    "card": {
      "title": "Analyzing hive sounds",
      "goal": "Listen to the bees to pick out hives that may have lost their queen.",
      "metric": "0.81",
      "context": "out of 1 on a new hive, 0.59 in a new recording season"
    }
  },
  "health": {
    "role": "Team lead",
    "name": "AI study of stroke history",
    "approach": "My team used LightGBM to rank BRFSS survey records by the likelihood of a self-reported history of stroke. TreeSHAP shows how each feature affected the score.",
    "result": "Of 162,637 records from 2025, 34.9% met the 3.5% score threshold. This group included 5,125 of 6,396 respondents who reported a previous stroke (80.1% sensitivity). Among those who met the threshold, 9.0% reported a previous stroke.",
    "limit": "The results do not use survey weights. Sensitivity was 55.2% among employed respondents. The team reviewed the 2025 data before the final rule change. The model is unsuitable for diagnosing strokes or predicting future strokes.",
    "question": "Why can two people of the same age receive different model scores?",
    "domain": "Explainable AI",
    "card": {
      "title": "AI study of stroke history",
      "goal": "Explain why two people of the same age get different scores.",
      "metric": "162,637",
      "context": "survey records from 2025 used for testing"
    }
  },
  "m1": {
    "name": "Choking first aid support",
    "domain": "First aid",
    "card": {
      "title": "Choking first aid support",
      "status": "Research in progress"
    }
  },
  "attend": {
    "role": "Team lead",
    "name": "AttendSift AI · Chatwork time tracking",
    "approach": "My team and I extracted names, dates and hours worked from Chatwork messages. HR staff can open the original message to check any entry before finalizing the timesheet.",
    "result": "On October 21, 2026, 542 tests passed and 1 was skipped. When a staff list is available, the Excel export includes 5 worksheets, one dedicated to collaborators.",
    "limit": "These tests cover software behavior. Extraction accuracy on real messages needs a separate evaluation.",
    "question": "How do you log overtime for several people from one message?",
    "domain": "Time tracking",
    "card": {
      "title": "Time tracking from Chatwork",
      "goal": "Take hours from chat messages and check them against the source before exporting to Excel.",
      "metric": "542",
      "context": "software tests passed, 1 skipped"
    }
  },
  "intern": {
    "role": "Main developer",
    "name": "TTS Manager · Intern scheduling",
    "approach": "I reviewed the rules for counting internship sessions, designed the sync process and verified the web, desktop and Google Apps Script versions. HR can view the schedule for the next 12 weeks.",
    "result": "The old version overcounted sessions in 379 cases where internships ended early. After the fix, all three versions matched an independent Python calculation in 20,000 of 20,000 simulated cases.",
    "limit": "The test cases were generated automatically. Actual personnel records are kept separate.",
    "question": "Which weeks will the team be short of interns?",
    "domain": "Workforce planning",
    "card": {
      "title": "Scheduling interns",
      "goal": "Count sessions correctly and see staffing gaps in the next 12 weeks.",
      "metric": "20,000",
      "context": "simulated schedules counted correctly in all 3 versions"
    }
  },
  "pdf": {
    "role": "Team lead",
    "name": "Khánh AI Notebook · PDF search",
    "approach": "My team and I extracted the table of contents and text from each page, built a search index and ranked passages with BM25. Each result links to the original PDF page.",
    "result": "Our team wrote 83 test questions. The correct section ranked first for 25 of 26 queries that named a section. On 27 content-based questions, Recall@5 was 0.660.",
    "limit": "The tool searches one PDF with selectable text at a time. For 12 of 20 natural-language questions, a relevant passage appeared in the top 5 results.",
    "question": "Which page of the PDF contains the rule you need?",
    "domain": "Document search",
    "card": {
      "title": "Searching PDF documents",
      "goal": "Find a rule in a long document and open the page that contains it.",
      "metric": "25/26",
      "context": "questions that name a section found on the first try"
    }
  },
  "video": {
    "role": "AI team lead",
    "name": "AI-bproduction · Video production",
    "approach": "At B Productions, I led the AI team that designed the workflow for collecting briefs and sorting assets by purpose. The production team can review each scene, revise prompts and approve a version before export.",
    "result": "A shared set of 60 questions covers 9 video types. The interface supports Vietnamese, English and Japanese. Before generating images, the system checks for 32 types of issues and flags each as a blocker or a warning.",
    "limit": "These figures describe the features available. Video quality and cost need to be assessed for each order.",
    "question": "How do you keep a product looking consistent across scenes?",
    "domain": "Video production",
    "card": {
      "title": "Producing video ads",
      "goal": "Produce video ads while approving every scene before export.",
      "metric": "9",
      "context": "video types, with an interface in 3 languages"
    }
  },
  "retail": {
    "role": "Team lead",
    "name": "Retail sales forecasting",
    "approach": "My team analyzed 646,945 orders and combined Ridge and LightGBM with seasonal forecasts. I compared the daily sales forecasts against a baseline that used sales from the same day a year earlier.",
    "result": "Across three overlapping test periods in 2021 and 2022, mean absolute error (MAE) fell by 23.0–24.4%. R² ranged from 0.73 to 0.80.",
    "limit": "The test periods shared some dates. The reduction in error applies only to the historical data evaluated.",
    "question": "How much more accurate can daily sales forecasts get?",
    "domain": "Sales forecasting",
    "card": {
      "title": "Forecasting retail sales",
      "goal": "Forecast daily sales more closely than reusing last year’s figures.",
      "metric": "23.0–24.4%",
      "context": "less error than reusing last year’s sales"
    }
  },
  "yolo": {
    "role": "Exercise",
    "name": "YOLO11 · Person and head detection",
    "approach": "I used YOLO11 to detect people and heads in images, then compared the sizes of the bounding boxes to illustrate relative distance.",
    "result": "This computer vision exercise demonstrates the steps from an input image to the detected bounding boxes.",
    "limit": "The test set and distance estimation errors have yet to be published.",
    "question": "How can you tell who is closer to the camera in a photo?",
    "domain": "Computer vision",
    "card": {
      "title": "Detecting people in images",
      "goal": "Locate people and heads to estimate who is near and who is far.",
      "metric": "Exercise",
      "context": "for a computer vision course"
    }
  }
};
