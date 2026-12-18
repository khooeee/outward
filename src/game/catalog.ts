export const contracts = {
  weather: { name: 'Weather satellite', kg: 100, funds: 50_000, knowledge: 2 },
  telecom: { name: 'Communications satellite', kg: 300, funds: 120_000, knowledge: 4 },
  science: { name: 'Scientific observatory', kg: 500, funds: 0, knowledge: 80 },
  classified: { name: 'Classified payload', kg: 800, funds: 500_000, knowledge: 0 },
}

export const cargo = {
  solar: { name: 'Solar array', kg: 400, benefit: 'Generate 12 kW', report: 'The lights at Tranquility Base are on. Output holds at 12 kW.' },
  rover: { name: 'Prospecting rover', kg: 600, benefit: 'Find water ice', report: 'The rover has found ice beneath the crater floor.' },
  lab: { name: 'Science instruments', kg: 300, benefit: 'Survey radiation', report: 'Dosimeters identify a sheltered site for the crew quarters.' },
  robot: { name: 'Construction robot', kg: 500, benefit: 'Build 10 bunks', report: 'The construction robot has inflated a ten-person habitat.' },
  relay: { name: 'Communications relay', kg: 200, benefit: 'Halve future transit time', report: 'Direct guidance is online. Future lunar missions take half the time.' },
}

export type Contract = keyof typeof contracts
export type Cargo = keyof typeof cargo
export const contractIds = Object.keys(contracts) as Contract[]
export const cargoIds = Object.keys(cargo) as Cargo[]
