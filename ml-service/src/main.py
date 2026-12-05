from pathlib import Path
import math, json
import joblib
import pandas as pd
from fastapi import FastAPI
from pydantic import BaseModel, Field
ROOT=Path(__file__).resolve().parents[1]; app=FastAPI(title='QueueLess internal prediction service',version='0.1.0')
try: artifact=joblib.load(ROOT/'models/model.joblib')
except Exception: artifact=None
class Features(BaseModel):
 category:str; service:str; hour:int=Field(ge=0,le=23); weekday:int=Field(ge=0,le=6); ahead:int=Field(ge=0,le=5000); activeResources:int=Field(ge=1,le=1000); busyResources:int=Field(ge=0,le=1000); averageServiceMinutes:float=Field(gt=0,le=480); partySize:int=Field(ge=1,le=100); baseline:float=Field(ge=0,le=10080)
class Batch(BaseModel):
 items:list[Features]=Field(max_length=100)
@app.get('/health')
def health():return {'status':'ok','modelLoaded':artifact is not None,'selected':artifact['selected'] if artifact else None,'data':'synthetic'}
def predict(items):
 if not items:return []
 data=[x.model_dump() for x in items]; predictions=None
 if artifact and artifact['model'] is not None:predictions=artifact['model'].predict(pd.DataFrame(data)[artifact['features']])
 out=[]
 for i,x in enumerate(items):
  if predictions is None or not math.isfinite(float(predictions[i])):m=x.baseline;method='resource_baseline';radius=max(3,m*.25)
  else:m=max(0,round(float(predictions[i])));method='ml';radius=artifact['radius']
  out.append({'minutes':m,'lower':max(0,math.floor(m-radius)),'upper':math.ceil(m+radius),'method':method,'modelVersion':'synthetic-v1' if method=='ml' else None})
 return out
@app.post('/predict/wait')
def wait(x:Features):return predict([x])[0]
@app.post('/predict/batch')
def batch(x:Batch):return {'items':predict(x.items)}
@app.get('/metrics')
def metrics():return artifact['report'] if artifact else {'status':'not_trained'}
