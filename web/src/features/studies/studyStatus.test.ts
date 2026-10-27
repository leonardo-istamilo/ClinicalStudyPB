import { describe, expect, it } from 'vitest'
import { studyStatusLabels } from './studyStatus'

describe('studyStatusLabels', () => {
  it('traduz os quatro estados do estudo', () => {
    expect(studyStatusLabels).toEqual({
      PLANEJAMENTO: 'Planejamento',
      RECRUTAMENTO: 'Recrutamento',
      EXECUCAO: 'Execução',
      ENCERRADO: 'Encerrado',
    })
  })
})
