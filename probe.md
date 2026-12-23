# API probe

| Case | HTTP | ms | Reply |
|---|---|---|---|
| verify Rohit | 200 | 189 | `{"verified":true,"mobile":"9100000201","name":"Rohit Kumar","plan":"Airtel Xstream Fiber 100","pincode":"560034","data_left_gb":2875,"data_total_gb":3300,"plan_expires_on":"2027-01-15","message":"Thank you, Rohit. You are on Airtel Xstream Fiber 100. You have 2875 GB of data left. Your plan is valid till Friday, 15 January."}` |
| verify Sneha | 200 | 139 | `{"verified":true,"mobile":"9100000202","name":"Sneha Patel","plan":"Airtel Unlimited 5G","pincode":"400076","data_left_gb":0,"data_total_gb":50,"plan_expires_on":"2026-12-31","message":"Thank you, Sneha. You are on Airtel Unlimited 5G. You have used all 50 GB of your data. Your plan is valid till Thursday, 31 December."}` |
| verify Kiran | 200 | 64 | `{"verified":true,"mobile":"9100000204","name":"Kiran Rao","plan":"Airtel Xstream Fiber 300","pincode":"400076","data_left_gb":3100,"data_total_gb":3300,"plan_expires_on":"2027-01-10","message":"Thank you, Kiran. You are on Airtel Xstream Fiber 300. You have 3100 GB of data left. Your plan is valid till Sunday, 10 January."}` |
| wrong last 4 | 200 | 92 | `{"verified":false,"mobile":"9100000202","message":"The account number does not match. Please say the last four digits again."}` |
| unknown number | 404 | 60 | `{"error":"ACCOUNT_NOT_FOUND","message":"I could not find an account with this mobile number."}` |
| outage yes | 200 | 71 | `{"pincode":"560034","area":"Koramangala, Bengaluru","outage":true,"cause":"Fiber cut on the main line","eta_spoken":"by 6 PM today","message":"There is a network outage in Koramangala, Bengaluru because of a fiber cut on the main line. We expect to fix it by 6 PM today."}` |
| outage no | 200 | 62 | `{"pincode":"400076","area":"Powai, Mumbai","outage":false,"message":"There is no network outage in your area right now."}` |
| bad pincode | 422 | 62 | `{"error":"BAD_REQUEST","message":"The field 'pincode' is not a 6-digit pincode.","field":"pincode"}` |
| line test ok | 200 | 56 | `{"mobile":"9100000201","result":"ok","message":"The line test is fine. Your line is working."}` |
| line test fault | 200 | 49 | `{"mobile":"9100000204","result":"fault","fault_code":"ONT_LOS","fault_spoken":"Your fiber box is not getting a signal","self_fix":"Check that the green cable is tight at the box.","recommended_priority":"P2","message":"The test shows a problem. Your fiber box is not getting a signal. Check that the green cable is tight at the box."}` |
| line test unknown | 404 | 62 | `{"error":"ACCOUNT_NOT_FOUND","message":"I could not find an account with this mobile number."}` |
| ticket | 200 | 72 | `{"created":true,"ticket_id":"AT-46057","mobile":"9100000204","issue":"no_internet","priority":"P2","sla":"within 24 hours","message":"I have raised ticket A T 4 6 0 5 7. Our team will act on it within 24 hours."}` |
| ticket bad issue | 422 | 64 | `{"error":"BAD_REQUEST","message":"The field 'issue' is not one of: no_internet, slow_speed, no_signal, billing, other.","field":"issue"}` |
| ticket bad priority | 422 | 65 | `{"error":"BAD_REQUEST","message":"The field 'priority' is not one of: P1, P2, P3.","field":"priority"}` |
| wrong key | 401 | 58 | `{"error":"UNAUTHORIZED","message":"Missing or wrong API key. Send the header Authorization: Bearer <CLASS_KEY>."}` |
| wrong key, soft errors | 200 | 49 | `{"error":"UNAUTHORIZED","message":"Missing or wrong API key. Send the header Authorization: Bearer <CLASS_KEY>.","status":401}` |
| wrong path | 404 | 60 | `{"error":"NOT_FOUND","message":"No endpoint GET /v1/telecom/nothing. Check the URL in API.md."}` |
