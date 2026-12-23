'use strict';
const englishCategories=["All","Automation","Agriculture","Forecasting","Research"];
const englishProjects={
  "attend": {
    "name": "AttendSift AI · Chatwork time tracking",
    "summary": "Check hours against the original messages before exporting to Excel. 542 tests passed.",
    "approach": "My team and I extracted names, dates and hours worked from Chatwork messages. HR staff can open the original message to check any entry before finalizing the timesheet.",
    "result": "On October 21, 2026, 542 tests passed and 1 was skipped. When a staff list is available, the Excel export includes 5 worksheets, one dedicated to collaborators.",
    "limit": "These tests cover software behavior. Extraction accuracy on real messages needs a separate evaluation.",
    "question": "How do you log overtime for several people from one message?",
    "domain": "Time tracking",
    "card": {
      "title": "AttendSift AI",
      "description": "Check hours against Chatwork messages before exporting to Excel.",
      "metric": "542",
      "context": "tests passed, 1 skipped",
      "method": "Extract names, dates and hours while keeping a link to the original message for HR review."
    }
  },
  "video": {
    "name": "AI-bproduction · Video production",
    "summary": "The workflow covers 9 video types in 3 languages, from the client brief to the first cut.",
    "approach": "At B Productions, I led the AI team that designed the workflow for collecting briefs and sorting assets by purpose. The production team can review each scene, revise prompts and approve a version before export.",
    "result": "A shared set of 60 questions covers 9 video types. The interface supports Vietnamese, English and Japanese. Before generating images, the system checks for 32 types of issues and flags each as a blocker or a warning.",
    "limit": "These figures describe the features available. Video quality and cost need to be assessed for each order.",
    "question": "How do you keep a product looking consistent across scenes?",
    "domain": "Video production",
    "card": {
      "title": "AI-bproduction",
      "description": "Turn ad briefs into rough cuts and review each scene.",
      "metric": "9",
      "context": "video formats · Interface in 3 languages",
      "method": "Check prompts for 32 types of issues and separate warnings from errors that block generation."
    }
  },
  "intern": {
    "name": "TTS Manager · Intern scheduling",
    "summary": "Fixed an overcount when internships ended early and checked the fix against 20,000 simulations.",
    "approach": "I reviewed the rules for counting internship sessions, designed the sync process and verified the web, desktop and Google Apps Script versions. HR can view the schedule for the next 12 weeks.",
    "result": "The old version overcounted sessions in 379 cases where internships ended early. After the fix, all three versions matched an independent Python calculation in 20,000 of 20,000 simulated cases.",
    "limit": "The test cases were generated automatically. Actual personnel records are kept separate.",
    "question": "Which weeks will the team be short of interns?",
    "domain": "Workforce planning",
    "card": {
      "title": "TTS Manager",
      "description": "Count internship sessions and preview the next 12 weeks.",
      "metric": "20,000",
      "context": "simulations matched across 3 versions",
      "method": "Check web, desktop and Apps Script results against an independent Python calculation."
    }
  },
  "pdf": {
    "name": "Khánh AI Notebook · PDF search",
    "summary": "The correct section ranked first for 25 of 26 queries that named a section.",
    "approach": "My team and I extracted the table of contents and text from each page, built a search index and ranked passages with BM25. Each result links to the original PDF page.",
    "result": "Our team wrote 83 test questions. The correct section ranked first for 25 of 26 queries that named a section. On 27 content-based questions, Recall@5 was 0.660.",
    "limit": "The tool searches one PDF with selectable text at a time. For 12 of 20 natural-language questions, a relevant passage appeared in the top 5 results.",
    "question": "Which page of the PDF contains the rule you need?",
    "domain": "Document search",
    "card": {
      "title": "Khánh AI Notebook",
      "description": "Search a text-based PDF and open the page that contains the answer.",
      "metric": "25/26",
      "context": "named sections ranked first",
      "method": "Extract the table of contents, index each page and rank passages with BM25."
    }
  },
  "leaf": {
    "name": "Durian disease classification",
    "summary": "The model correctly classified 2,569 of 2,637 test images from 4 sources, achieving 97.4% accuracy.",
    "approach": "My team fine-tuned ConvNeXt-Tiny to classify 16 conditions in photos of leaves, fruit, branches and trunks. The app highlights the image regions that influenced each prediction so growers can inspect them.",
    "result": "Version 3 correctly classified 2,569 of 2,637 test images (97.4%). Macro-F1 reached 0.977. Both the training and test sets included images from all four sources.",
    "limit": "The model needs a separate evaluation on new orchards before wider use.",
    "question": "Which trees should growers inspect first?",
    "domain": "Computer vision",
    "card": {
      "title": "Durian disease detection",
      "description": "Classify 16 conditions from photos of durian leaves, branches, trunks and fruit.",
      "metric": "97.4%",
      "context": "of test images classified correctly",
      "method": "Fine-tune ConvNeXt-Tiny on 16 classes and highlight image regions that influence each prediction."
    }
  },
  "retail": {
    "name": "Retail sales forecasting",
    "summary": "Daily MAE fell by 23.0–24.4% compared with using sales from the same day a year earlier.",
    "approach": "My team analyzed 646,945 orders and combined Ridge and LightGBM with seasonal forecasts. I compared the daily sales forecasts against a baseline that used sales from the same day a year earlier.",
    "result": "Across three overlapping test periods in 2021 and 2022, mean absolute error (MAE) fell by 23.0–24.4%. R² ranged from 0.73 to 0.80.",
    "limit": "The test periods shared some dates. The reduction in error applies only to the historical data evaluated.",
    "question": "How much more accurate can daily sales forecasts get?",
    "domain": "Sales forecasting",
    "card": {
      "title": "Retail sales forecasts",
      "description": "Compare daily forecasts with sales on the same date a year earlier.",
      "metric": "23.0–24.4%",
      "context": "lower mean absolute error",
      "method": "Combine Ridge, LightGBM and seasonal forecasts. Evaluate on three overlapping test periods."
    }
  },
  "hive": {
    "name": "Nghe Tổ · Beehive audio classification",
    "summary": "With 24-hour aggregation, AUROC was 0.81 when holding out a hive and 0.59 when holding out a trial.",
    "approach": "My team combined logistic regression and random forests using 522 audio features to detect signs that a colony had lost its queen or had yet to accept a new one.",
    "result": "We used data from 4 hives across 2 queen removal trials. After aggregating predictions over 24 hours, AUROC reached 0.81 when we held out each hive in turn for testing. It fell to 0.59 when we held out an entire trial.",
    "limit": "Results varied considerably with the way we split the data. Beekeepers still need to inspect the hives in person.",
    "question": "Can the sound of bees tell us which hive to inspect first?",
    "domain": "Audio analysis",
    "card": {
      "title": "Nghe Tổ",
      "description": "Use bee sounds to flag hives that may have lost their queen.",
      "metric": "0.81 / 0.59",
      "context": "AUROC by hive and by trial",
      "method": "Aggregate scores over 24 hours, then compare holding out a hive with holding out an entire trial."
    }
  },
  "health": {
    "name": "AI study of stroke history",
    "summary": "Explore how the model scored 162,637 survey records on self-reported stroke history.",
    "approach": "My team used LightGBM to rank BRFSS survey records by the likelihood of a self-reported history of stroke. TreeSHAP shows how each feature affected the score.",
    "result": "Of 162,637 records from 2025, 34.9% met the 3.5% score threshold. This group included 5,125 of 6,396 respondents who reported a previous stroke (80.1% sensitivity). Among those who met the threshold, 9.0% reported a previous stroke.",
    "limit": "The results do not use survey weights. Sensitivity was 55.2% among employed respondents. The team reviewed the 2025 data before the final rule change. The model is unsuitable for diagnosing strokes or predicting future strokes.",
    "question": "Why can two people of the same age receive different model scores?",
    "domain": "Explainable AI",
    "card": {
      "title": "AI study of stroke history",
      "description": "Explain model scores for self-reported stroke history using survey responses.",
      "metric": "162,637",
      "context": "survey records from 2025",
      "method": "Use TreeSHAP to explain LightGBM scores. This study cannot diagnose or predict a stroke."
    }
  },
  "yolo": {
    "name": "YOLO11 · Person and head detection",
    "summary": "A computer vision exercise in object detection and relative distance estimation.",
    "approach": "I used YOLO11 to detect people and heads in images, then compared the sizes of the bounding boxes to illustrate relative distance.",
    "result": "This computer vision exercise demonstrates the steps from an input image to the detected bounding boxes.",
    "limit": "The test set and distance estimation errors have yet to be published.",
    "question": "How can you tell who is closer to the camera in a photo?",
    "domain": "Computer vision",
    "card": {
      "title": "YOLO11",
      "description": "Detect people and heads to illustrate relative distance.",
      "metric": "Exercise",
      "context": "in computer vision",
      "method": "Compare bounding box sizes. The test set and distance errors have yet to be published."
    }
  },
  "m1": {
    "name": "Choking first aid support",
    "domain": "First aid",
    "card": {
      "title": "Choking first aid support",
      "description": "Research in progress"
    }
  }
};
