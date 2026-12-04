import api from './axios';

export const loanAnalysis5cApi = {
  list: (params) =>
    api
      .get('/loan-analysis-5c', { params })
      .then((r) => r.data.analyses || r.data.data || r.data),
  stats: () => api.get('/loan-analysis-5c/stats').then((r) => r.data),
  members: () => api.get('/loan-analysis-5c/options/members').then((r) => r.data),
  loansForMember: (memberNo) =>
    api.get(`/loan-analysis-5c/options/loans/${memberNo}`).then((r) => r.data),
  context: (memberNo, loanNo) =>
    api.get(`/loan-analysis-5c/context/${memberNo}/${loanNo}`).then((r) => r.data),
  get: (id) => api.get(`/loan-analysis-5c/${id}`).then((r) => r.data),
  save: (values, id) =>
    (id
      ? api.put(`/loan-analysis-5c/${id}`, values)
      : api.post('/loan-analysis-5c', values)
    ).then((r) => r.data),
  approve: (id) => api.post(`/loan-analysis-5c/${id}/approve`).then((r) => r.data),
  remove: (id) => api.delete(`/loan-analysis-5c/${id}`).then((r) => r.data),
};

export default loanAnalysis5cApi;
