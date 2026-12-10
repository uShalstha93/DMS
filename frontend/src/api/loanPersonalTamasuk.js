import api from './axios';

export const loanPersonalTamasukApi = {
  list: (params) =>
    api
      .get('/loan-personal-tamasuk', { params })
      .then((r) => r.data.loanPersonalTamasuks || r.data.data || r.data),
  stats: () => api.get('/loan-personal-tamasuk/stats').then((r) => r.data),
  members: () => api.get('/loan-personal-tamasuk/options/members').then((r) => r.data),
  loansForMember: (memberNo) =>
    api.get(`/loan-personal-tamasuk/options/loans/${memberNo}`).then((r) => r.data),
  context: (memberNo, loanNo) =>
    api.get(`/loan-personal-tamasuk/context/${memberNo}/${loanNo}`).then((r) => r.data),
  get: (id) => api.get(`/loan-personal-tamasuk/${id}`).then((r) => r.data),
  save: (values, id) =>
    (id
      ? api.put(`/loan-personal-tamasuk/${id}`, values)
      : api.post('/loan-personal-tamasuk', values)
    ).then((r) => r.data),
  approve: (id) => api.post(`/loan-personal-tamasuk/${id}/approve`).then((r) => r.data),
  remove: (id) => api.delete(`/loan-personal-tamasuk/${id}`).then((r) => r.data),
};

export default loanPersonalTamasukApi;
