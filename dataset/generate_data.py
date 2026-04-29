import pandas as pd
import numpy as np
from datetime import datetime, timedelta
import os

np.random.seed(42)

start_date = datetime(2023, 1, 1, 0, 0, 0)
end_date   = datetime(2024, 1, 1, 0, 0, 0)
dates      = pd.date_range(start=start_date, end=end_date, freq='h')[:-1]

records = []
for dt in dates:
    hour        = dt.hour
    day_of_week = dt.weekday()
    month       = dt.month
    is_weekend  = 1 if day_of_week >= 5 else 0

    if 7 <= hour <= 9:
        base = 65 + np.random.normal(0, 8)
    elif 17 <= hour <= 20:
        base = 80 + np.random.normal(0, 10)
    elif 22 <= hour or hour <= 5:
        base = 15 + np.random.normal(0, 5)
    else:
        base = 40 + np.random.normal(0, 7)

    if is_weekend:
        base += 20 if 10 <= hour <= 18 else -10

    if month in [6, 7, 8]:   base += 15
    elif month in [12, 1, 2]: base -= 10

    temp_base   = {1:15,2:17,3:22,4:28,5:33,6:36,7:35,8:34,9:30,10:25,11:20,12:16}
    temperature = temp_base[month] + np.random.normal(0, 3)
    if temperature > 35: base += 12

    demand_pct      = max(0, min(100, base))
    active_chargers = max(0, min(20, int((demand_pct/100)*20 + np.random.normal(0,1))))
    power_load      = max(0, active_chargers * 7.2 + np.random.normal(0, 5))
    queue           = max(0, int(active_chargers - 18 + np.random.normal(0,1))) if active_chargers > 15 else 0

    if demand_pct > 75:   price = round(12 + np.random.uniform(0,4), 2)
    elif demand_pct > 50: price = round(9  + np.random.uniform(0,2), 2)
    else:                 price = round(6  + np.random.uniform(0,2), 2)

    records.append({
        'timestamp':       dt.strftime('%Y-%m-%d %H:%M:%S'),
        'hour':            hour,
        'day_of_week':     day_of_week,
        'month':           month,
        'is_weekend':      is_weekend,
        'temperature':     round(temperature, 1),
        'demand_percent':  round(demand_pct, 2),
        'active_chargers': active_chargers,
        'total_chargers':  20,
        'power_load_kw':   round(power_load, 2),
        'queue_length':    queue,
        'price_per_kwh':   price,
    })

df = pd.DataFrame(records)
df.to_csv(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'ev_charging_data.csv'), index=False)
print(f"Dataset generated: {len(df)} rows")