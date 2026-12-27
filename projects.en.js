'use strict';
const englishGroups=[
 {"name": "Agriculture", "goal": "Help growers and beekeepers know what to check first."},
 {"name": "Biomedicine", "goal": "Show who should be checked first and why, and support first aid."},
 {"name": "Business automation", "goal": "Cut manual work while keeping every result easy to check."},
 {"name": "Forecasting and computer vision", "goal": "Forecast sales from past orders and find people in images."}
];
const englishProjects={
  "leaf": {
    "page": "en/projects/durian-leaf-disease/",
    "role": "Team project",
    "name": "Durian leaf disease detection",
    "approach": "My team fine-tuned ConvNeXt-Tiny to classify photos of durian leaves. The app highlights the image regions that influenced the prediction. If there is no plant in the photo, it says so and names no disease.",
    "result": "The model identified 2,569 of 2,637 test photos correctly (97.4%), covering leaves, stems and fruit. Growers can compare the highlighted areas with signs on the actual leaf.",
    "limit": "The overall result does not show accuracy on leaf photos alone. On two photo sets from orchards it had never seen, the model told healthy from diseased leaves in 99.3% and 96.7% of the photos, but the exact name was wrong more often.",
    "question": "Which signs on the leaf influenced the model’s prediction?",
    "domain": "Computer vision",
    "card": {
      "headline": "Photograph one leaf and learn what ails the tree",
      "title": "Durian leaf disease detection",
      "goal": "Spot disease in leaf photos and show the signs, so growers can compare.",
      "metric": "97.4%",
      "context": "of test photos recognized correctly"
    }
  },
  "hive": {
    "page": "en/projects/beehive-sounds/",
    "role": "Team lead",
    "name": "Nghe Tổ · Beehive audio classification",
    "approach": "Each minute of sound becomes 522 numbers. Logistic regression and a random forest together score how likely it is that a colony has lost its queen or has yet to accept a new one. The score is compared with the same hive when it was healthy, then averaged over a day. The beekeeper sees which hive in which area to open and why, and a 3D model shows the eight moves of opening it.",
    "result": "We used data from 4 hives across 2 queen removal trials. After aggregating predictions over 24 hours, AUROC reached 0.81 when we held out each hive in turn for testing. It fell to 0.59 when we held out an entire trial. When the reminder rules were replayed on these hives, all four lost queens were reported, after 45 hours at the latest. In exchange, 6 of the 16 reminders were false.",
    "limit": "At another apiary in Canada the result was only 0.56, no better than guessing. The 0.81 takes the first twelve healthy hours as its reference; with other healthy hours the middle result is 0.76. The lights cannot be used for the Asian honey bee yet. No beekeeper has tried it in the field, and beekeepers still need to open the hive and look.",
    "question": "Can the sound of bees tell us which hive to inspect first?",
    "domain": "Audio analysis",
    "card": {
      "headline": "Listen to the bees and know which hive to open first",
      "title": "Analyzing hive sounds",
      "goal": "Listen to the bees to pick out hives that may have lost their queen.",
      "metric": "0.81",
      "context": "out of 1 on a new hive, 0.59 in a new recording season"
    }
  },
  "health": {
    "page": "en/projects/stroke-check-up-priority/",
    "role": "Team lead",
    "name": "AI study of stroke history",
    "approach": "LightGBM scores each record from 19 pieces of information, by how closely it resembles people who reported a past stroke in the US BRFSS survey. The software invites from the top of the list until the slots are filled. People with a past stroke or atrial fibrillation go first. TreeSHAP states why each person is invited. Patients get a page of their own that shows their conditions on a 3D body and keeps the blood pressure they measure at home.",
    "result": "Tested on 83,382 employed people from the 2025 survey. When 5% of the list is invited, the AI finds 400 of the 1,224 people who had had a stroke (32.7%). Counting risk factors finds 312 (25.5%) and ranking by age finds 212 (17.3%). Across all 162,637 records, the 3.5% score threshold catches 80.1% of the people with a past stroke.",
    "limit": "The data comes from the US and nothing has been tested in Vietnam yet. Once 37% of the list can be invited, counting risk factors is only 1.8 percentage points behind. This comparison was added after the team had seen the 2025 data, so it was repeated on the 2019–2023 data and pointed the same way. The model is unsuitable for diagnosing strokes or predicting future strokes.",
    "question": "When check-up slots are limited, who should be invited first?",
    "domain": "Explainable AI",
    "card": {
      "headline": "Check-up slots are limited. Who should be invited first?",
      "title": "AI study of stroke history",
      "goal": "When check-up slots are limited, pick whom to invite first and say why.",
      "metric": "33/100",
      "context": "people with a past stroke are found by inviting only 5%, ranking by age finds 17"
    }
  },
  "m1": {
    "name": "Choking first aid support",
    "domain": "First aid",
    "card": {
      "headline": "When air cannot reach the lungs",
      "title": "Choking first aid support",
      "status": "Research in progress"
    }
  },
  "attend": {
    "page": "en/projects/timesheets-from-chat/",
    "role": "Team lead",
    "name": "AttendSift AI · Chatwork time tracking",
    "approach": "My team and I use a language model (Gemini, Claude or OpenAI) to pull names, dates and hours out of Chatwork messages. Rules in the code check every entry against its message. HR staff can open the original message to settle doubtful entries before finalizing the timesheet.",
    "result": "The team made the AI’s answer wrong in one place for each of 4,800 made-up messages kept aside. In none of them did the mistake reach the timesheet, while the version before let 63.1% through. In return, 87.5% of those messages wait for a person.",
    "limit": "The AI in this test is simulated and the team wrote the sentences. How many real messages are read correctly has not been measured.",
    "question": "How do you log overtime for several people from one message?",
    "domain": "Time tracking",
    "card": {
      "headline": "Overtime messages become a timesheet, with nothing guessed",
      "title": "Time tracking from Chatwork",
      "goal": "Take hours from chat messages and check them against the source before exporting to Excel.",
      "metric": "0/4,800",
      "context": "made-up messages misread by the AI reach the timesheet, 63.1% before"
    }
  },
  "intern": {
    "page": "en/projects/intern-scheduling/",
    "role": "Main developer",
    "name": "TTS Manager · Intern scheduling",
    "approach": "I reviewed the rules for counting internship sessions, designed the sync process and verified the web, desktop and Google Apps Script versions. HR can view the schedule for the next 12 weeks.",
    "result": "The old version overcounted sessions in 379 cases where internships ended early. After the fix, all three versions matched an independent Python calculation in 20,000 of 20,000 simulated cases. Schedules typed by hand are now read correctly, and the app asks when a line is unclear.",
    "limit": "The test cases were generated automatically. Actual personnel records are kept separate.",
    "question": "Which weeks will the team be short of interns?",
    "domain": "Workforce planning",
    "card": {
      "headline": "See staff gaps twelve weeks ahead",
      "title": "Scheduling interns",
      "goal": "Count sessions correctly and see staffing gaps in the next 12 weeks.",
      "metric": "20,000",
      "context": "simulated schedules counted correctly in all 3 versions"
    }
  },
  "pdf": {
    "page": "en/projects/pdf-search/",
    "role": "Team lead",
    "name": "Khánh AI Notebook · PDF search",
    "approach": "Typed without accents, with a slip or in other words, a question still finds its passage. My team puts the accents back, compares words with BM25 and compares meaning with a model that runs on the computer. Every result is the original text and links to its PDF page.",
    "result": "For all 45 everyday questions the right passage is among the first five results. The version before found 24. On 578 public questions written by others, the right passage comes first in 96.0%, and in 95.2% when typed without accents.",
    "limit": "The tool searches one PDF with selectable text at a time. When a document has no answer, it notices 8 of 12 questions, so readers should always check the original text.",
    "question": "Which page of the PDF contains the rule you need?",
    "domain": "Document search",
    "card": {
      "headline": "Type a question and open the page you need",
      "title": "Searching PDF documents",
      "goal": "Find a rule in a long document and open the page that contains it.",
      "metric": "45/45",
      "context": "everyday questions find their passage among the first five"
    }
  },
  "video": {
    "page": "en/projects/ad-video-studio/",
    "role": "AI team lead",
    "name": "AI-bproduction · Video production",
    "approach": "At B Productions I lead the AI team that designed the workflow for taking in briefs and sorting assets by purpose. The production team can review each scene, revise prompts and approve a version before export.",
    "result": "A shared set of 60 questions covers 9 video types. The interface supports Vietnamese, English and Japanese. Before generating images, the system checks for 32 types of issues and flags each as a blocker or a warning.",
    "limit": "These figures describe the features available. Video quality and cost need to be assessed for each order.",
    "question": "How do you keep a product looking consistent across scenes?",
    "domain": "Video production",
    "card": {
      "headline": "A wrong scene goes back before the film is joined",
      "title": "Producing video ads",
      "goal": "Produce video ads while approving every scene before export.",
      "metric": "32",
      "context": "kinds of mistakes are checked for before any image is made"
    }
  },
  "retail": {
    "page": "en/projects/revenue-forecast/",
    "role": "Team lead",
    "name": "Retail sales forecasting",
    "approach": "My team analyzed 646,945 orders and combined Ridge and LightGBM with seasonal forecasts. I compared the daily sales forecasts against a baseline that used sales from the same day a year earlier.",
    "result": "Across three overlapping test periods in 2021 and 2022, mean absolute error (MAE) fell by 23.0–24.4%. R² ranged from 0.73 to 0.80.",
    "limit": "The test periods shared some dates. The reduction in error applies only to the historical data evaluated.",
    "question": "How much more accurate can daily sales forecasts get?",
    "domain": "Sales forecasting",
    "card": {
      "headline": "Daily sales forecasts with 23% less error",
      "title": "Forecasting retail sales",
      "goal": "Forecast daily sales more closely than reusing last year’s figures.",
      "metric": "23.0–24.4%",
      "context": "less error than reusing last year’s sales"
    }
  },
  "yolo": {
    "page": "en/projects/person-detection/",
    "role": "Team lead",
    "name": "YOLO11 · Person and head detection",
    "approach": "My team labeled people and heads, checked every box and trained YOLO11. The size of a box shows whether a person is near, in the middle or far away.",
    "result": "The pipeline runs from labeling and training to the levels of distance, and serves as an exercise in a computer vision course. The version on this website puts 657 of 688 pairs of people (95.5%) in the right order from near to far, measured on 120 street scenes made in 3D with known distances.",
    "limit": "This measurement uses the ready-made YOLO11n-pose and scenes made in 3D, not photos of real streets. The distance is relative and not yet in meters. The model that the team trained, its code and its test set have yet to be published.",
    "question": "How can you tell who is closer to the camera in a photo?",
    "domain": "Computer vision",
    "card": {
      "headline": "One photo, and an estimate of who is near and who is far",
      "title": "Detecting people in images",
      "goal": "Locate people and heads to estimate who is near and who is far.",
      "metric": "95.5%",
      "context": "of pairs put in the right order, on 3D street scenes"
    }
  }
};
