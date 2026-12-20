# Visão de Produto, Funcionalidades e Análise Estratégica — Sistema Cazuá

> **Status:** Baseado integralmente na arquitetura e no código implementados no monorepo `grupocazua` (`BackEnd/` e `FrontEnd/`) até dezembro de 2026 (Sprint 46).
> **Objetivo:** Servir como referência única para **posicionamento comercial** (pitch, landing page, proposta de valor), **documentação de produto** (onboarding interno e arquitetura de negócio) e **análise estratégica de gaps** (roadmap competitivo).

---

## 1. Visão Executiva e Posicionamento Comercial

O **Sistema Cazuá** é uma plataforma **PropTech SaaS B2B multi-tenant** focada em **governança de obras e demandas**, **controle rastreável de almoxarifado central** e **inteligência de custos e composições** para o setor da construção civil, gestão de projetos e infraestrutura pública.

Enquanto ERPs tradicionais do setor exigem implantações longas e pesadas — e ferramentas genéricas de tarefas não entendem estoque, NF, parecer técnico nem composições SINAPI — o Cazuá ocupa o espaço intermediário pragmático: **tira a operação do caos de WhatsApp, Excel, e-mail e pastas soltas no Drive** com governança real, trilha de auditoria imutável e curva de adoção rápida.

### 1.1. Antes vs. Depois (Contra a Rotina Informal)

| Dor na Rotina Atual (WhatsApp + Excel + Drive) | Como o Sistema Cazuá Resolve Hoje |
| :--- | :--- |
| **Demandas e decisões se perdem em conversas e e-mails** | Cada obra ou demanda recebe protocolo único (`{SIGLA}.{AAAA}{MM}{0001}`), status claro e timeline cronológica auditável (`TimelineEvent`) centralizando comentários, documentos, mudanças de fase e pareceres; além do módulo **Publicações** para centralizar comunicados internos, procedimentos e instruções normativas. |
| **Priorização subjetiva ("quem grita mais alto")** | Triagem técnica baseada na **Matriz GUT** (Gravidade × Urgência × Tendência, score de `1` a `125`) registrada junto ao parecer técnico. |
| **Desvios, perdas e furos no estoque sem responsável** | Almoxarifado Central com catálogo único, fluxo de **Requisição de Material (RM)** com aprovação total/parcial ou recusa justificada, devolução de sobras e **estorno contábil imutável** (sem deleção física ou edição destrutiva). |
| **Custo real da obra só aparece no fechamento (ou nunca)** | Cada entrada grava o custo unitário *snapshot* e cada alocação líquida (saída menos devolução) apropria automaticamente o **Custo Direto Acumulado por Obra**, quebrado em Material, Mão de Obra, Equipamento e Capital/Verba. |
| **Retrabalho para montar pareceres e laudos formais** | Emissão direta no sistema com código próprio (`parecerCode`), GPS/mapa interativo, anexos em nuvem, rascunho automático e exportação em **PDF timbrado** com fotos e múltiplos assinantes. |
| **Planilhas de referência difíceis de consultar** | Base de composições e insumos padrão SINAPI (`Planning`) pesquisável por múltiplas palavras-chave, UF, mês e ano, com detalhamento dos itens/coeficientes de cada composição. |
| **Falta de controle sobre quem vê, altera ou apaga dados** | Arquitetura multi-tenant com RBAC (`OWNER`, `ADMIN`, `MEMBER`, `VIEWER`), equipe dedicada de almoxarifado e política rígida de *soft delete* em todo o sistema. |

### 1.2. Proposta de Valor e Pitch por Segmento (ICP)

#### Construtoras e Empreiteiras (Pequeno e Médio Porte)
- **Dor central:** desperdício e descontrole de material entre o pátio central e múltiplas obras simultâneas, dificultando saber o custo real de cada empreendimento.
- **Pitch direto:** *"Saia das planilhas de estoque e das requisições pelo WhatsApp. Controle entradas por NF, aprove solicitações de campo com baixa automática e acompanhe o custo direto acumulado de cada obra em tempo real."*
- **Módulos-chave:** Almoxarifado Central (RM, envio direto, devolução, estorno auditável), Custo Direto por Obra, Obras/Demandas, Publicações (procedimentos e avisos), Acervo Digital (R2) e Planejamento (consulta de composições).

#### Gestoras de Projetos / PMOs de Engenharia e Manutenção Predial ou Industrial
- **Dor central:** grande volume de demandas técnicas dispersas, dificuldade em justificar prioridades para a diretoria/clientes e retrabalho na emissão de pareceres formais com evidências.
- **Pitch direto:** *"Centralize toda a carteira de demandas com protocolo único, priorize com Matriz GUT e emita pareceres técnicos timbrados com geolocalização, fotos e histórico auditável em minutos."*
- **Módulos-chave:** Projetos e Demandas (6 status + Matriz GUT), Parecer Técnico com mapa/GPS e PDF multi-assinantes, Timeline unificada, Publicações (instruções normativas e comunicados), Equipes/RBAC e Minhas Tarefas sincronizadas.

#### Setor Público / Prefeituras / Secretarias de Obras
- **Dor central:** exigência de rastreabilidade para auditoria e órgãos de controle, padronização de protocolos/documentos oficiais, priorização transparente de demandas municipais e referência em tabelas oficiais (SINAPI).
- **Pitch direto:** *"Governança, transparência e trilha de auditoria pronta para prestação de contas: protocolo automático, parecer técnico oficial em papel timbrado, consulta a composições de referência por UF/competência e almoxarifado sem exclusão física de registros."*
- **Módulos-chave:** Protocolo `{SIGLA}.{AAAA}{MM}{0001}`, Soft Delete + Estorno Contábil Imutável, PDF oficial timbrado com múltiplos assinantes, Publicações (atos internos, normas e avisos), Importação em massa de demandas (CSV), Base de Composições (`Planning`) e Acervo Digital com controle de exclusão por administrador.

---

## 2. Mapa Completo de Funcionalidades Implementadas (Core Operacional)

O diagrama abaixo representa o fluxo operacional ponta a ponta efetivamente implementado no código atual:

```mermaid
flowchart LR
    A["Demanda / Obra (Protocolo Automático)"] --> B["Triagem Técnica (Matriz GUT 1-125)"]
    B --> C["Parecer Técnico (GPS, Mapa, Anexos R2)"]
    C --> D["PDF Timbrado (Fotos + Assinantes)"]
    A --> E["Timeline Auditável e Equipe da Obra"]
    F["Almoxarifado Central (Entradas com NF)"] --> G["RM Pendente / Envio Direto"]
    G -->|"Aprovação total ou parcial"| H["Alocação na Obra (Custo Direto)"]
    H -->|"Devolução"| F
    F -->|"Correção"| I["Estorno Contábil Imutável"]
    J["Base Planning (SINAPI / Composições)"] -.->|"Consulta de referência"| B
```

### 2.1. Obras, Demandas e Governança Técnica
- **Arquitetura no código:** `BackEnd/src/projects/` | `FrontEnd/src/app/(main)/dashboard/projects/` | `FrontEnd/src/components/dashboard/`
- **Ciclo de vida com 6 status:** `DEMAND` (Demanda), `PLANNING` (Planejamento), `EXECUTION` (Em Execução), `ON_HOLD` (Paralisada), `COMPLETED` (Concluída) e `INVALID` (Inválida/Improcedente).
- **Protocolo sequencial automático:** geração atômica via coleção `Counter` no padrão `{SIGLA}.{AAAA}{MM}{0001}`, utilizando a sigla (`acronym`, até 4 caracteres) configurada na organização.
- **Priorização técnica por Matriz GUT:** registro detalhado de notas `1` a `5` (Gravidade × Urgência × Tendência), gerando `priorityScore` de `1` a `125` salvo junto aos critérios originais (`priorityDetails`).
- **Emissão de Parecer Técnico (`EmitParecerModal`):**
  - Gera código próprio de parecer (`parecerCode`).
  - Permite atualizar status, título técnico, datas (`startDate`, `endDate`), localização e Matriz GUT no mesmo ato.
  - Captura de geolocalização via GPS do navegador e seleção interativa em mapa **OpenStreetMap / OpenLayers**.
  - Upload de anexos diretamente para o **Cloudflare R2**.
  - **Rascunho automático no `localStorage`** por obra (`draft_parecer_${projectId}`), evitando perda de texto e anexos em fechamentos acidentais.
- **Exportação de Parecer Oficial em PDF (`ExportPdfModal` / `jsPDF`):**
  - Aplica automaticamente **papel timbrado corporativo** (cabeçalho, rodapé e logo configurados em Branding da organização).
  - Permite incluir imagens já anexadas ao evento e até **4 fotos adicionais** no momento da geração.
  - Suporte dinâmico a **múltiplos assinantes** com nome e cargo customizáveis.
- **Timeline / Diário Auditável (`TimelineEvent`):** eventos tipados em `COMMENT` (comentário), `STATUS_CHANGE` (mudança de fase), `DOCUMENT` (TAP, projeto básico, descrição inicial) e `REPORT` (diário de obra).
- **Gestão de equipe por obra (`ManageTeamDrawer`):** vinculação e remoção de membros com registro automático na timeline.
- **Importação em massa (`bulk-import`):** carga de demandas via planilha CSV restrita a `ADMIN` e `OWNER`, com validação Zod e normalização de datas no padrão brasileiro (`DD/MM/YYYY`).
- **Controle comercial de plano (*Smart Lock*):** no plano `FREE`, a organização pode operar até **2 demandas**; demandas excedentes ficam congeladas em modo somente leitura até o upgrade para o plano `PRO`.

### 2.2. Almoxarifado Central, Estoque e Custos Diretos por Obra
- **Arquitetura no código:** `BackEnd/src/resources/` | `FrontEnd/src/app/(main)/dashboard/resources/` | `FrontEnd/src/components/resources/`
- **Catálogo de recursos:** organizado em 4 categorias (`MATERIAL`, `LABOR`, `EQUIPMENT`, `CAPITAL`), com unidade de medida, custo padrão (`standardCost`), saldo atual no pátio central (`currentStock`) e desativação lógica (*soft delete* bloqueado se `currentStock !== 0`).
- **Entradas de estoque (`ENTRY`):** registro de quantidade, custo unitário *snapshot*, documento de origem/NF (`origin`), observações (`notes`) e anexos.
- **Rastreabilidade da última NF no catálogo (`ResourceCatalog`):** painel expansível por item exibindo dados da última entrada ativa (NF, quantidade, custo unitário e total, autor, data/hora e observações) e histórico da última entrada estornada.
- **Fluxo de Requisição de Material (RM):**
  - Equipe da obra solicita recurso (`PENDING`).
  - Almoxarife analisa e pode **aprovar integralmente**, **aprovar parcialmente** (`approvedQuantity`) ou **recusar com justificativa obrigatória** (`REJECTED`).
- **Envio direto para obra (`allocate-direct`):** alocação imediata para o destino utilizando `ProjectSearchCombobox` (busca em memória sem acentos, normalização case-insensitive e cache compartilhado via React Query).
- **Devolução de obra (`RETURN`):** retorno de sobras ao almoxarifado central com impacto positivo no saldo e abatimento no custo acumulado da obra.
- **Estorno contábil imutável (`CancelEntryModal` / "Estornar e Novo Lançamento"):**
  - Nenhuma transação é editada ou apagada fisicamente.
  - A correção ocorre por estorno com justificativa obrigatória, gravando `isCanceled`, `canceledBy`, `canceledAt` e `cancelReason`.
  - Quando a parte do material já foi alocada, o sistema permite o estorno exibindo alerta explícito de **saldo temporariamente negativo** (antes/depois) e oferece reabertura imediata do modal de entrada pré-preenchido para relançar os dados corretos.
- **Precisão numérica:** todos os cálculos financeiros e de estoque utilizam mitigação de ponto flutuante (`Precision.round`).
- **Extrato e auditoria (`TransactionHistory`):** filtro por período em fuso local, exibição de autor/data/hora/observações/auditoria de estorno e totalização separada de **Entradas** e **Saídas líquidas (obras)**.
- **Custo Direto Acumulado por Obra (`ProjectCostSummary`):** consolidação automática do valor apropriado por projeto com distribuição percentual por categoria (`MATERIAL`, `LABOR`, `EQUIPMENT`, `CAPITAL`).
- **Equipe do Almoxarifado (`warehouse.schema.ts` / `ManageWarehouseTeamDrawer`):** permissão específica de almoxarife desacoplada do cargo global da organização.

### 2.3. Planejamento e Base de Composições de Custos
- **Arquitetura no código:** `BackEnd/src/planning/` | `FrontEnd/src/app/(main)/dashboard/planning/` | `FrontEnd/src/components/planning/`
- **Estrutura de dados (`Planning`):** modelo multi-referência (`isGlobal`, `organizationId`, `state`, `referenceMonth`, `referenceYear`) com campos compatíveis com bases padrão SINAPI (`grupo`, `codigoComposicao`, `tipo`, `insumo`, `descricao`, `unidade`, `coeficiente`, `custo`, `isSummary`), já operando em produção com mais de **65 mil documentos**.
- **Consulta e exploração:** busca textual multi-palavra, filtros por metadados/grupo/tipo/insumo, agrupamento dinâmico (`/grouped`) e expansão de todos os insumos/itens de uma composição (`/composition/:codigoComposicao/items`).
- **Carga e atualização de custos:** endpoints `/upload` (estrutura completa) e `/upload-costs` (atualização incremental em massa via `bulkWrite` por código de composição), restritos ao **Master Admin** (`SUPER_ADMIN_EMAIL`).
- **Limitação explícita atual:** este módulo atua hoje exclusivamente como **base de consulta e referência técnica**. Ainda não existe vínculo nativo para montar um orçamento completo dentro de um `Project` e compará-lo ao realizado.

### 2.4. Painel Executivo, Tarefas Pessoais e Visibilidade
- **Arquitetura no código:** `FrontEnd/src/app/(main)/dashboard/page.tsx` | `DashboardMetrics.tsx` | `ActivityLog.tsx` | `BackEnd/src/personal-tasks/` | `PersonalTasksPanel.tsx`
- **Indicadores executivos (`DashboardMetrics`):** cards interativos com atalhos filtrados para Total de Demandas, Em Planejamento, Em Execução, Concluídas no ano corrente e Meus Projetos (onde o usuário está alocado).
- **Minhas Tarefas (`PersonalTasksPanel` + módulo `personal-tasks`):**
  - Persistência online privada por `(organizationId, userId)` no MongoDB com cache local para abertura instantânea e sincronização entre abas.
  - Migração silenciosa e idempotente de tarefas antigas salvas no `localStorage`.
  - Listagem de todas as pendentes + concluídas nos últimos 30 dias (histórico preservado no banco).
  - Mutações otimistas e ação **"Desfazer"** ao excluir tarefa (via *soft delete* e rota `/restore`).
- **Activity Log:** timeline unificada dos eventos recentes de toda a organização.

### 2.5. Publicações (Comunicados Internos, Procedimentos e Instruções Normativas)
- **Arquitetura no código:** `BackEnd/src/posts/` | `BackEnd/src/summary/` | `FrontEnd/src/app/(main)/dashboard/posts/` | `FrontEnd/src/components/posts/`
- **Propósito central:** centralizar informações oficiais da organização — **comunicados internos, procedimentos operacionais padrão (POPs), instruções normativas e avisos** — com busca por título, conteúdo ou autor e paginação.
- **Editor Markdown com prévia:** criação e edição com `MDEditor`, prévia renderizada (`MarkdownPreview`), controle de publicação imediata (`published`) e restrição de autoria/edição/exclusão para `ADMIN` e `OWNER`.
- **Organização de texto corporativo com IA (`POST /summary/text` via BFF `/api/summary/text`):** botão *"Organizar conteúdo com IA"* validado com `ZodValidationPipe` no BackEnd e prompt reescrito na Sprint 46 para redação técnica e corporativa, preservando integralmente fatos, códigos, prazos e responsáveis.

### 2.6. Acervo Digital (Cloudflare R2)
- **Arquitetura no código:** `BackEnd/src/storage/` | `FrontEnd/src/app/(main)/dashboard/storage/`
- Upload direto via **URLs pré-assinadas** (Cloudflare R2), sem trafegar binários pelo servidor da API.
- Controle e dedução de franquia de armazenamento (`storageUsed`) em bytes/MB conforme o plano da organização.
- Listagem de ativos da empresa e exclusão restrita a `ADMIN` e `OWNER`.

### 2.7. Multi-Tenancy, Governança (RBAC), Branding e Operação SaaS
- **Arquitetura no código:** `BackEnd/src/organization/` | `BackEnd/src/users/` | `BackEnd/src/auth/` | `FrontEnd/src/app/(main)/dashboard/{people,settings,master-admin}/`
- **Multi-tenancy lógico:** isolamento estrito por `x-org-id` e `x-org-role` com troca rápida de empresa via `OrgSwitcher` (um mesmo usuário pode atuar em múltiplas construtoras, clientes ou secretarias).
- **Gestão de Equipe (RBAC):** convite/cadastro de colaboradores com cargos (`OWNER`, `ADMIN`, `MEMBER`, `VIEWER`), edição de cargo e remoção com proteção contra autoedição/autoremovação.
- **Identidade Visual (Branding):** upload de logo, cabeçalho e rodapé oficiais (reutilizados diretamente nos pareceres PDF) e cor primária.
- **Painel Master Admin:** gestão de organizações/planos (`FREE`, `PRO`, `ENTERPRISE`), gestão de bases `Planning` e administração de `API Clients`.
- **Segurança e Confiabilidade Operacional:** autenticação JWT com claims `issuer`/`audience`, validação Zod em todos os payloads, recuperação de senha multi-tenant, documentação OpenAPI/Swagger protegida por Basic Auth e **rotina automatizada de backup diário do MongoDB para o Cloudflare R2** (GitHub Actions).

---

## 3. O Que o Sistema Resolve na Rotina Diária

### 3.1. Por Papel / Persona

| Papel / Persona | Rotina Sem o Cazuá | O Que Faz no Cazuá Hoje | Ganho Concreto |
| :--- | :--- | :--- | :--- |
| **Diretor / Sócio / Secretário de Obras** | Pede status em reuniões semanais ou grupos de WhatsApp; só descobre estouro de material no fim do mês e perde comunicados em grupos. | Acompanha indicadores no Painel Geral, consulta o Custo Direto Acumulado por obra, publica comunicados/instruções normativas em **Publicações** e audita a timeline e pareceres. | Visibilidade executiva em tempo real e canal oficial único de diretrizes e avisos. |
| **Engenheiro / Gestor de Obras** | Monta pareceres no Word, cola fotos manualmente, perde histórico de versões e prioriza demandas no feeling. | Recebe demandas protocoladas, aplica Matriz GUT, emite parecer técnico com GPS/mapa/anexos, exporta PDF timbrado e consulta procedimentos vigentes em **Publicações**. | Padronização técnica, economia de horas por parecer e defesa objetiva das prioridades. |
| **Almoxarife / Suprimentos** | Anota retiradas em caderno ou planilha; não sabe qual obra levou o material nem se houve devolução. | Registra entradas por NF, aprova/recusa RMs com baixa automática, controla devoluções e corrige erros via estorno auditável. | Fim do "furo de estoque fantasma" e rastreabilidade completa de quem pediu, aprovou e recebeu. |
| **Orçamentista / Planejamento** | Procura planilhas SINAPI antigas em pastas locais, perdendo tempo filtrando insumos manualmente. | Pesquisa composições e insumos multi-referência (UF/mês/ano) com expansão instantânea dos itens e coeficientes. | Consulta centralizada e padronizada para toda a equipe técnica. |
| **Equipe de Campo / Fiscal** | Envia fotos soltas, pedidos de material sem contexto e não tem onde conferir normas/procedimentos atualizados. | Solicita materiais via RM vinculada à obra, registra eventos na timeline, consulta procedimentos/avisos em **Publicações**, gerencia tarefas pessoais e acessa o acervo. | Comunicação estruturada, normas sempre à mão e fim do "eu pedi semana passada e ninguém viu". |

### 3.2. Aderência por Segmento

| Dimensão | Construtoras e Empreiteiras | Gestoras de Projetos / PMOs | Setor Público / Prefeituras |
| :--- | :--- | :--- | :--- |
| **Principal caso de uso hoje** | Controle de almoxarifado central entre múltiplas obras e apropriação de custo direto. | Triagem de carteira de demandas, priorização GUT, alocação de equipes e pareceres técnicos. | Registro protocolado de demandas públicas, emissão de parecer oficial timbrado e auditoria. |
| **Maior diferencial imediato** | Fluxo RM + envio direto + devolução + estorno contábil + última NF por item. | Matriz GUT + timeline cronológica + PDF timbrado multi-assinantes + GPS/mapa. | Soft delete integral + protocolo padronizado + base de composições SINAPI por UF/mês/ano. |
| **Objeção comum já respondida** | *"Meus almoxarifes não vão se adaptar a um ERP complexo."* → Interface minimalista, busca rápida de projeto e fluxo direto. | *"Cada cliente exige um papel timbrado diferente."* → Multi-tenancy com branding (logo/cabeçalho/rodapé) isolado por organização. | *"E se alguém apagar um lançamento ou parecer?"* → Proibição de hard delete e trilha contábil imutável com justificativa. |

---

## 4. Avaliação Crítica dos Módulos Satélites

Além do core operacional de obras, almoxarifado e planejamento, o repositório contém módulos complementares com níveis distintos de maturidade e aderência ao negócio. A tabela abaixo recomenda o destino estratégico de cada um:

| Módulo | Estado Atual no Código | Veredito Estratégico | Justificativa e Ação Recomendada |
| :--- | :--- | :--- | :--- |
| **API Clients** (`BackEnd/src/api-clients/`, aba no Master Admin) | **Ativo e maduro.** Credenciais `x-client-id`/`x-client-secret` (SHA-256 + `timingSafeEqual`), `allowedOrgIds`, rotação de segredo e recuperação de senha dinâmica por app parceira. | **Manter como Infraestrutura / Add-on Enterprise** | Excelente alavanca B2B para integrar apps de campo, ERPs externos ou portais municipais sem compartilhar o JWT secret da plataforma. |
| **Transcrição de Áudio** (`POST /transcription/upload`) e **Organização de Texto** (`POST /summary/text`) | **Endurecidos e ativos (Sprint 46).** `TranscriptionController` agora protegido por `AuthGuard` e sem rota legada de YouTube. `SummaryModule` agora validado via `ZodValidationPipe`, consumido via BFF `/api/summary/text` e com prompt corporativo/técnico ativo em **Publicações**. | **Reorientar Transcrição para o Core Operacional** | `Summary` já agrega valor direto em **Publicações**. Próximo passo da Onda 1: plugar `POST /transcription/upload` + `summary/text` dentro de **Emitir Parecer / Diário de Obra** para ditar relatos técnicos em campo. |
| **Landing Pages Multi-tenant** (`/sites/[domain]`) e **Leads** (`BackEnd/src/landing-pages/`) | **Ativos no backend/middleware e em Configurações** (subdomínio dinâmico por `hostname`, tema HSL, conteúdo MDX e captura de leads). | **Reposicionar como Add-on Comercial / Portal Externo** | Não deve ser vendido junto no pitch do ERP de obras, pois confunde o comprador técnico. Para **construtoras**, vira add-on opcional de vitrine/captação. Para **PMOs e prefeituras**, é uma base excelente para evoluir para **Portal de Transparência e Abertura de Demandas** públicas. |
| **Marketing / Gerador de Reels** (`summary/reels`, `/dashboard/marketing/reels`, `reel.schema.ts`) | **Removido na Sprint 46** (sem apagar eventual coleção histórica no MongoDB). | **Removido do Produto** | Foge dos 3 ICPs operacionais e diluía o foco em engenharia e governança. |
| **Código Morto e Órfãos** (`monetizationLinks`, `AdmPost.tsx`, `TextSummarizer.tsx`, `reunion.instructions.ts`, `transcription.dto.ts`) | **Removidos na Sprint 46.** | **Limpeza Concluída** | Eliminada dívida técnica e ruído visual/conceitual no repositório. |

> **Nota sobre o módulo Publicações:** reclassificado na Sprint 46 como **Core Operacional (seção 2.5)** por ser o repositório oficial de comunicados internos, procedimentos, instruções normativas e avisos da organização.

---

## 5. Análise Estratégica de Gaps vs. Mercado

Régua competitiva utilizada: **Sienge** (ERP completo e pesado para construtoras/incorporadoras), **Obra Prima** (gestão acessível de obras e financeiro para pequenas/médias construtoras), **OrçaFascio** (orçamentação pública/privada com foco em SINAPI/composições) e **Mobuss Construção** (qualidade, segurança e mobilidade em canteiro).

### 5.1. Onde o Cazuá Já Vence ou se Diferencia Hoje
1. **Implantação leve e moderna:** sem o peso e o custo de onboarding de ERPs legados (Sienge), com dark mode nativo, interface responsiva e multi-tenancy pronto para consultorias e grupos empresariais.
2. **Governança técnica nativa:** união de **protocolo sequencial + Matriz GUT + Parecer Técnico com mapa/GPS + PDF timbrado multi-assinantes** em um fluxo único — algo fraco ou ausente em ferramentas focadas só em obra privada (Obra Prima) ou só em orçamento (OrçaFascio).
3. **Rigor contábil no almoxarifado:** política real de *soft delete*, precisão decimal (`Precision.round`), rastreabilidade da última NF e estorno imutável com justificativa — aderência forte tanto para dono de construtora quanto para fiscalização pública.
4. **Arquitetura pronta para ecossistema:** BFF Next.js, RBAC, storage pré-assinado no R2, backups diários automatizados e API Clients B2B já operacionais.

### 5.2. Matriz Priorizada de Gaps (P0 / P1 / P2)

| Gap | Prioridade | Estado Atual no Cazuá | Referência de Mercado | Impacto por Segmento (Construtora / PMO / Público) |
| :--- | :---: | :--- | :--- | :--- |
| **Orçamento de Obra + Orçado vs. Realizado** | **P0** | `Planning` é apenas consulta e `ProjectCostSummary` mostra só o realizado (sem meta orçada, BDI ou Curva ABC). | OrçaFascio / Sienge | **Alto / Alto / Crítico.** Conectar composições do `Planning` ao `Project` destrava o maior valor potencial já semeado no banco. |
| **Cronograma Físico-Financeiro (EAP) + Medições (BM)** | **P0** | Projeto possui apenas `startDate`, `endDate` e campo `progress` (`0–100`) sem etapas, dependências ou boletim de medição. | Sienge / Obra Prima | **Crítico / Crítico / Crítico.** Essencial para acompanhar avanço físico real, liberar pagamentos e prestar contas de contratos. |
| **Diário de Obra (RDO) Estruturado + Mobile/Offline** | **P0** | `TimelineEvent` tem enum `REPORT`, mas é texto livre — sem campos de clima, efetivo, equipamentos, ocorrências ou modo offline. | Mobuss / Obra Prima | **Alto / Alto / Médio.** Em canteiro sem sinal estável, sem RDO estruturado e offline o engenheiro volta para o papel/WhatsApp. |
| **Notificações Ativas e Alertas Operacionais** | **P0** | Fluxos de RM pendente, recusa, estoque baixo/negativo e prazos não disparam notificações push, e-mail ou WhatsApp. | Obra Prima / Sienge | **Alto / Alto / Alto.** Sem alerta ativo, aprovações de RM travam e o sistema exige checagem manual constante. |
| **Compras, Fornecedores e Importação de XML de NF-e** | **P1** | Campo `origin` na entrada de estoque é texto livre; não há cadastro de fornecedor, cotação, pedido de compra nem parser de XML. | Sienge / Obra Prima | **Crítico / Médio / Médio.** Elimina digitação manual de entradas e viabiliza comparação de preços e histórico por fornecedor. |
| **Financeiro por Obra (Contas a Pagar/Receber e Fluxo de Caixa)** | **P1** | Não existe módulo financeiro (títulos, vencimentos, conciliação, centros de custo). | Sienge / Obra Prima | **Crítico / Baixo / Baixo.** Maior bloqueio para construtoras privadas substituírem completamente as planilhas financeiras. |
| **Gestão Documental de Engenharia + Assinatura Digital** | **P1** | Storage R2 é um repositório plano por organização, sem pastas por obra, versionamento de pranchas ou assinatura Gov.br/ICP-Brasil. | Construcode / Setor Público | **Médio / Alto / Crítico.** Versionamento evita uso de projeto revisado antigo; assinatura eletrônica fecha o ciclo oficial do parecer. |
| **Portal Externo (Cliente / Transparência)** | **P1** | Base técnica existe em `landing-pages`, mas não expõe andamento de obras, pareceres ou abertura de demandas externas. | Obra Prima / Prefeituras | **Alto / Alto / Crítico.** Reduz ligações de status em construtoras/PMOs e atende diretamente transparência pública. |
| **Qualidade (FVS / PBQP-H) e SST (DDS / EPIs)** | **P2** | Inexistente no código atual. | Mobuss | **Médio / Baixo / Baixo.** Diferencial relevante apenas em construtoras certificadas e obras de médio/grande porte. |
| **BI Gerencial, Exportações (Excel/PDF) e RBAC Granular** | **P2** | Painel mostra 5 contadores básicos; falta exportação consolidada de carteira/extrato e permissão para ocultar custos de perfis operacionais. | Sienge / Power BI | **Médio / Alto / Alto.** Necessário para clientes Enterprise e órgãos públicos com múltiplos níveis hierárquicos. |

### 5.3. Sugestão de Roadmap em 3 Ondas

#### Onda 1 — Curto Prazo (Fechar o Ciclo Técnico e Ativar Diferenciais já Construídos)
1. **IA de Campo Nativa no Parecer / RDO:** reutilizar `POST /transcription/upload` (já blindado com `AuthGuard`) e `POST /summary/text` (já validado com Zod via BFF) dentro do `EmitParecerModal` para ditar e estruturar pareceres técnicos a partir de áudio.
2. **RDO Estruturado (versão web/mobile responsiva):** evoluir o tipo `REPORT` da timeline com clima, efetivo, equipamentos, atividades e galeria de fotos padronizada.
3. **Notificações Ativas:** alertas in-app e por e-mail (via Resend já integrado) para RM pendente/aprovada/recusada, estoque negativo/mínimo e mudança de status de obra.
4. **✅ Limpeza de Produto (Concluída na Sprint 46):** módulo **Publicações** mantido e posicionado no core (com prompt corporativo/técnico e textos padronizados); módulo `Marketing / Reels` e códigos mortos/órfãos (`monetizationLinks`, `AdmPost`, `TextSummarizer`, `reunion.instructions`, rota legada YouTube) removidos; `Summary` e `Transcription` blindados com `AuthGuard`, `ZodValidationPipe` e BFF `/api/summary/text`.

#### Onda 2 — Médio Prazo (Conectar Planejamento, Custo e Execução)
1. **Orçamento por Obra (Orçado × Realizado):** conectar `Planning` (composições SINAPI) aos `Projects`, com cálculo de BDI, quantitativos e comparação direta contra o `ProjectCostSummary` do almoxarifado.
2. **EAP / Cronograma de Etapas e Medições (BM):** quebrar o projeto em fases com peso físico/financeiro, alimentando o progresso automaticamente a partir das medições aprovadas.
3. **Compras e Entrada via XML de NF-e:** cadastro de fornecedores e leitura automática de XML para alimentar entradas do almoxarifado central com menos erro humano.

#### Onda 3 — Longo Prazo (Consolidar como Plataforma de Referência nos 3 ICPs)
1. **Gestão Documental por Obra + Assinatura Digital (Gov.br / ICP-Brasil)** nos pareceres PDF timbrados.
2. **Portal Externo** (evolução do módulo `landing-pages` para Portal do Cliente em construtoras/PMOs e Portal de Transparência/Abertura de Demandas em prefeituras).
3. **Financeiro Operacional por Obra** (foco em construtoras) e **Offline-First** (PWA com fila de sincronização para canteiro).
4. **Exportações Gerenciais (Excel/PDF) e RBAC Granular** (controle de visibilidade de custos e relatórios por papel).

---

*Documento mantido em `docs/visao-produto-funcionalidades.md`. Ao concluir grandes evoluções funcionais registradas em `documento-arquitetura-vivo.txt`, revise especialmente as Seções 2 e 5.2.*
