# ClinicalStudyPB - Módulo Mobile (Portal do Participante)

Aplicativo mobile desenvolvido para o sistema de gestão de estudos clínicos **ClinicalStudyPB**, permitindo que os participantes acessem seus estudos, acompanhem cronogramas e interajam com as pesquisas de forma segura e intuitiva.

## Sumário

- [ClinicalStudyPB - Módulo Mobile (Portal do Participante)](#clinicalstudypb---módulo-mobile-portal-do-participante)
- [Tecnologias Utilizadas](#tecnologias-utilizadas)
- [Estrutura do Projeto](#estrutura-do-projeto)
- [Pré-requisitos](#pré-requisitos)
- [Instalação e Execução](#instalação-e-execução)
- [Testes Automatizados](#testes-automatizados)

---

## Tecnologias Utilizadas

O projeto foi construído utilizando as ferramentas mais modernas do ecossistema React Native:
- **React Native** (`v0.88.0`)
- **Expo** (SDK 58)
- **TypeScript**
- **Expo Router** (Roteamento baseado em arquivos)
- **Jest & React Native Testing Library** (Testes automatizados e cobertura)

---

##  Estrutura do Projeto

```text
mobile/
├── __tests__/           # Testes unitários e de componentes (Jest)
├── src/
│   └── app/             # Rotas e telas baseadas em arquivos (Expo Router)
│       ├── index.tsx    # Tela de Login
│       └── ...
├── package.json         # Dependências e scripts do projeto
└── tsconfig.json        # Configuração do TypeScript
```

---

##  Pré-requisitos

Certifique-se de ter instalado em sua máquina:
- **Node.js** (versão LTS recomendada)
- **npm** ou **yarn**
- Aplicativo **Expo Go** no seu smartphone (opcional para testes físicos) ou um emulador configurado (Android/iOS).

---

##  Instalação e Execução

1. Acesse a pasta do módulo mobile a partir da raiz do repositório:
   ```bash
   cd mobile
   ```

2. Instale as dependências do projeto:
   ```bash
   npm install
   ```

3. Inicie o servidor de desenvolvimento do Expo:
   ```bash
   npx expo start
   ```
   * Siga as instruções no terminal para abrir o aplicativo no emulador ou escaneie o QR Code com o aplicativo Expo Go no seu celular.

---

##  Testes Automatizados

O projeto conta com testes unitários configurados para validar componentes e fluxos de navegação.

- Para rodar os testes em modo interativo (Watch):
  ```bash
  npm test
  ```

- Para rodar os testes em ambiente de Integração Contínua (CI) com relatório de cobertura:
  ```bash
  npm run test:ci
  ```