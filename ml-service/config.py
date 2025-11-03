# type: ignore
# file config.py

import os
from pathlib import Path


PROJECT_PATH = os.path.dirname(os.path.abspath(__file__))


OUTPUTS_DIR = Path(PROJECT_PATH) / "outputs"
REPORT_DIR = OUTPUTS_DIR / "reports"  
FIG_DIR = OUTPUTS_DIR / "figs"


OUTPUTS_DIR.mkdir(parents=True, exist_ok=True)
REPORT_DIR.mkdir(parents=True, exist_ok=True)
FIG_DIR.mkdir(parents=True, exist_ok=True)

DATA_PATH = os.path.join(PROJECT_PATH,"data", "heart.csv")
CLEAN_PATH = os.path.join(FIG_DIR,"data","heart_clean.csv")


FEATURES_NUM = ['age','avg_glucose_level','bmi']

FEATURES_BIN = ['hypertension','heart_disease']

FEATURES_CAT = ['gender','ever_married','work_type','Residence_type','smoking_status']

TARGET = 'stroke'