import axios from 'axios';

const api = axios.create({ baseURL: 'http://localhost:5000', timeout: 30000 });

export const fetchStats          = ()          => api.get('/stats').then(r => r.data);
export const fetchPrediction     = (params)    => api.post('/predict', params).then(r => r.data);
export const fetch24hPredictions = (temp=28)   => api.get(`/predict/24h?temperature=${temp}`).then(r => r.data);
export const fetchWeekPredictions= (temp=28)   => api.get(`/predict/week?temperature=${temp}`).then(r => r.data);
export const fetchPricing        = (temp=28)   => api.get(`/pricing/suggest?temperature=${temp}`).then(r => r.data);
export const fetchRawData        = (pg=1,pp=50)=> api.get(`/load-data?page=${pg}&per_page=${pp}`).then(r => r.data);
export const trainModels         = ()          => api.post('/train').then(r => r.data);
export const healthCheck         = ()          => api.get('/health').then(r => r.data);

export default api;