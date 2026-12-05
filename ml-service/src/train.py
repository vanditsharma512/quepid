"""Generate reproducible discrete-event queues and evaluate numerical regressors.
Synthetic outcomes only; durations/capacity assumptions are not empirical data.
"""
from pathlib import Path
import json, math, heapq, random
import numpy as np
import pandas as pd
import joblib
from sklearn.compose import ColumnTransformer
from sklearn.preprocessing import OneHotEncoder
from sklearn.pipeline import Pipeline
from sklearn.ensemble import RandomForestRegressor
from sklearn.linear_model import LinearRegression
from sklearn.tree import DecisionTreeRegressor
from sklearn.metrics import mean_absolute_error, mean_squared_error
ROOT=Path(__file__).resolve().parents[1]
CATS=['category','service']; NUMS=['hour','weekday','ahead','activeResources','busyResources','averageServiceMinutes','partySize','baseline']; FEATURES=CATS+NUMS
SERVICES={'general':{'general':8},'hospital':{'opd':12,'registration':5,'lab':8,'pharmacy':5},'restaurant':{'dining':55,'takeaway':8},'bank':{'deposit':6,'withdrawal':6,'account':18,'loan':25,'verification':10,'support':8}}
def simulate(days=50,seed=42):
 rng=random.Random(seed); rows=[]
 for day in range(days):
  for category,svcs in SERVICES.items():
   for service,mean in svcs.items():
    n=rng.randint(2,5); caps=[2,4,6,8,4][:n] if service=='dining' else [30]*n
    # heap-free arrays: one virtual resource timeline for actual outcomes, one using known expected durations.
    actual=[0.]*n; expected=[0.]*n; history=[]; at=9*60.
    for j in range(30 if service=='dining' else 45):
     hour=int(at//60); peak=1.7 if hour in (10,11,12,13) else .9; at+=rng.expovariate(peak/(mean/n*1.1)); hour=int(at//60)
     if at>=18*60:break
     party=rng.randint(1,min(8,max(caps))) if service=='dining' else 1
     choices=[i for i,c in enumerate(caps) if c>=party]
     # Predicted resource times are based on known averages, not future realized service durations.
     i=min(choices,key=lambda i:(max(at,expected[i]),caps[i],i)); base=max(0,expected[i]-at)
     # Expected residuals from known service events; actual completion only used once it has happened.
     for k in choices:
      if actual[k]<=at:expected[k]=min(expected[k],at)
     i=min(choices,key=lambda i:(max(at,expected[i]),caps[i],i)); base=max(0,expected[i]-at)
     a=min(choices,key=lambda i:(max(at,actual[i]),caps[i],i)); start=max(at,actual[a]); true=max(0,start-at)
     # Actual service duration is hidden until simulated completion. Varies by time/day.
     factor=1.18 if hour in (10,11,12,13) else .90
     d=max(1,rng.lognormvariate(math.log(mean*factor)-.12,.48)); cleaning=5 if service=='dining' else 0
     ahead=sum(1 for x in history if x>at)
     rows.append(dict(day=day,category=category,service=service,hour=hour,weekday=day%7,ahead=ahead,activeResources=len(choices),busyResources=sum(actual[k]>at for k in choices),averageServiceMinutes=mean,partySize=party,baseline=round(base,3),actualWait=round(true,3)))
     actual[a]=start+d+cleaning; expected[i]=max(at,expected[i])+mean+cleaning;history.append(start)
 return pd.DataFrame(rows)
def metrics(y,p):return {'mae':round(float(mean_absolute_error(y,p)),4),'rmse':round(float(mean_squared_error(y,p)**.5),4)}
def main():
 df=simulate(); out=ROOT/'datasets/simulated';out.mkdir(parents=True,exist_ok=True);df.to_csv(out/'queue_training.csv',index=False)
 train=df[df.day<35]; val=df[(df.day>=35)&(df.day<43)];test=df[df.day>=43]; ytrain=train.actualWait; candidates={};pre=ColumnTransformer([('cat',OneHotEncoder(handle_unknown='ignore'),CATS),('num','passthrough',NUMS)])
 for name,model in [('linear',LinearRegression()),('tree',DecisionTreeRegressor(max_depth=9,min_samples_leaf=20,random_state=42)),('random_forest',RandomForestRegressor(n_estimators=50,max_depth=12,min_samples_leaf=8,n_jobs=2,random_state=42))]:
  pipe=Pipeline([('pre',pre),('model',model)]);pipe.fit(train[FEATURES],ytrain);candidates[name]=pipe
 predictions={'historical_mean':np.full(len(val),ytrain.mean()),'queue_formula':val.ahead*val.averageServiceMinutes/val.activeResources,'resource_baseline':val.baseline.to_numpy()};predictions.update({name:np.maximum(0,m.predict(val[FEATURES])) for name,m in candidates.items()}); val_scores={n:metrics(val.actualWait,p) for n,p in predictions.items()}
 selected=min(['resource_baseline',*candidates],key=lambda n:val_scores[n]['mae']);test_preds={'historical_mean':np.full(len(test),ytrain.mean()),'queue_formula':test.ahead*test.averageServiceMinutes/test.activeResources,'resource_baseline':test.baseline.to_numpy()};test_preds.update({n:np.maximum(0,m.predict(test[FEATURES])) for n,m in candidates.items()}); scores={n:metrics(test.actualWait,p) for n,p in test_preds.items()};radius=float(np.quantile(np.abs(val.actualWait-predictions[selected]),.9));by_cat={c:metrics(test.loc[test.category==c,'actualWait'],test_preds[selected][test.category.to_numpy()==c]) for c in SERVICES}
 # Refit selected pipeline only? Keep same fitted model to preserve reported holdout metrics.
 report={'data':'synthetic discrete-event simulation','seed':42,'rows':len(df),'train_rows':len(train),'validation_rows':len(val),'test_rows':len(test),'selected':selected,'validation':val_scores,'test':scores,'selected_test_by_category':by_cat,'validation_absolute_error_p90':radius,'version':'synthetic-v1','warning':'Synthetic accuracy does not establish real-world performance. Simulation does not model all appointment/priority/no-show scenarios.'}
 (ROOT/'models').mkdir(exist_ok=True);joblib.dump({'model':candidates.get(selected),'selected':selected,'radius':radius,'features':FEATURES,'report':report},ROOT/'models/model.joblib');(ROOT/'models/metrics.json').write_text(json.dumps(report,indent=2));print(json.dumps(report,indent=2))
if __name__=='__main__':main()
