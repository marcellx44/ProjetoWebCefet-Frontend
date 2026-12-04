import api from './api'
import type { Certificate, CertificateListResponse } from '@/types/certificate'

export const certificateService = {
  async listMine(accessToken: string): Promise<Certificate[]> {
    const { data } = await api.get<CertificateListResponse>('/certificates', {
      params: { page: 1, limit: 100, sortBy: 'issuedAt', order: 'desc' },
      headers: { Authorization: `Bearer ${accessToken}` },
    })
    return data.data
  },

  verificationUrl(code: string): string {
    return `${api.defaults.baseURL}/certificates/verify/${encodeURIComponent(code)}`
  },
}
