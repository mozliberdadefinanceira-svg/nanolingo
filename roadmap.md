# NanoLingo — expansão da trilha

## Amostra isolada Good morning
- [x] Criar /amostra-good-morning com quadro branco animado, mão seguindo o traço, nascer do sol, personagens e legendas pelo relógio do áudio; aulas intactas.
- [x] Reutilizar apenas trechos da Ava enviada, português calmo aprovado e inglês restaurado ao ritmo normal; nenhuma mudança global de voz.
- [x] Áudio de 22 s / 223 KB guardado localmente; 4 testes passam, computador/telemóvel sem erros ou overflow, pausa sincronizada e recarga com downloads de áudio bloqueados.
- [ ] Reabertura totalmente offline no app instalado do domínio: aguarda deploy e teste físico, pois a pré-visualização não registra o worker.

## Offline no domínio Cloudflare
- [x] Gerar sw.js e Workbox na pasta pública real do deploy (dist/client no Lovable, .output/public fora), antes do catálogo de arquivos do servidor; cabeçalhos de atualização para sw.js.
- [x] 24 testes passaram; geração real de sw.js/Workbox verificada e conta temporária standalone manteve três recargas e abriu a aula com serviços online bloqueados. Worker real no domínio ainda depende de deploy; pré-visualização não o registra.
- [ ] Confirmar atualização no domínio publicado; depende de novo deploy Cloudflare.

## Identidade NanoLingo e sessão persistente
- [x] Substituir também o favicon.ico antigo pelo mascote NanoLingo.
- [x] Restaurar imediatamente a conta guardada, sem página de vendas intermédia nem logout por verificação transitória.
- [x] Testar recarregamento autenticado (3 recargas sem página de vendas) e conservar a limpeza de dados apenas na saída explícita.

## Instalação e reabertura offline (Ducma005x)
- [x] Corrigir páginas offline e conservar acesso local da conta sem chamadas bloqueantes à rede.
- [x] Convidar a instalar após as perguntas e antes do WhatsApp, com instalação nativa/iOS e opção de pular.
- [x] Manter convite no topo do navegador e sugerir instalação ao iniciar, sem barreiras no aplicativo instalado.
- [x] 483 testes passaram; conta temporária verificou perguntas → instalação → WhatsApp, convite no navegador, entrada direta standalone simulada e navegação sem internet; computador e instruções iOS sem overflow. Worker gerado isoladamente com a configuração real abriu/recarregou rota não visitada offline.
- [ ] Reabertura real no telemóvel instalado: aguarda publicação e telefone físico; pré-visualização não registra worker e não oferece instalação nativa real.

## Targeted storage security finding
- [x] Load and fix only `lov_db_storage_objects_owner_unbound_v1_2a56cdb9d6d605d7`.
- [x] Remove broad student reads, preserve authenticated signed checkout images, verify direct access is denied, and mark the finding resolved; no other finding changed.

## Áudios prontos das aulas e boas-vindas
- [x] Gerar 5.408 trechos bilingues reais em 39 coleções, sem depender do motor de voz do aparelho.
- [x] Reproduzir automaticamente as explicações das aulas e as boas-vindas no primeiro toque, com alternativa segura.
- [x] Verificar aula, pronúncia, boas-vindas e dois turnos automáticos de microfone no navegador com conta temporária; 280 testes passam, sem teste em Android físico.

## Ritmo falado e microfone no Android
- [x] Corrigir fallback português pt-BR e recuperação sem saltar explicações.
- [x] Ensinar inglês → significado → repetir inglês → microfone → elogio → compreensão em português, com transições curtas.
- [x] Testar falhas de voz e verificar a aula autenticada com motores simulados; 268 testes passam, microfone abre 13–21 ms após a fala, sem teste em Android físico.

## Organização administrativa
- [x] Separar saques pendentes do histórico e filtrar por país e período.
- [x] Filtrar alunos por contas de hoje, ontem ou desta semana, mantendo país em destaque.
- [x] Destacar pagamentos pendentes no topo e ligar às solicitações.
- [x] Testar regras de filtragem e verificar o painel autenticado; 263 testes passam.

## Layout sem rolagem
- [x] Compactar autenticação e escolha de país, sem mascote inicial e sem rolagem.
- [x] Adaptar lição e sessão prática a uma única tela, mantendo voz e controlos.
- [x] Verificar autenticação e lição em celular e computador, sem overflow vertical; 257 testes passam.

## Comprovativos e acesso temporário
- [x] Liberar o plano temporariamente após envio e tornar aprovação/rejeição atómicas e protegidas.
- [x] Pedir motivo de rejeição, avisar o aluno e oferecer WhatsApp de suporte.
- [x] Testar envio de ficheiro, Básico temporário e aprovado, upgrade Avançado temporário, rejeição para Grátis e aviso com conta temporária; 248 testes passam.

## Partilha de progresso no WhatsApp
- [x] Adicionar mensagem com ofensiva, XP e convite pessoal nas comemorações, convites e Início.
- [x] Testar o link e verificar a partilha com uma conta temporária autenticada em computador e celular; lição concluída com voz simulada.

- [x] Destacar a escolha do país antes do cadastro, com bandeiras e avanço para o formulário.
- [x] Fixar bandeira/prefixo no celular e limitar os dígitos pelo país, com testes.
- [x] Confirmar no acesso e no fluxo real que o progresso continua sincronizado na nuvem.

- [x] Cápsula local da própria voz, comparação antes/depois e gestão das gravações.
- [x] Reações afetivas e animadas do NanoLingo nas lições e jogos.
- [x] Baús surpresa por vitória, combo e recorde, com coleção no Livro B2.
- [x] Testar regras (158 testes) e verificar gravação, comparação, exclusão, combo, recorde e coleção persistente no navegador; captação com microfone sintético, sem teste em telefone físico.

- [x] Corrigir áudio automático e botões na etapa de significado em português, com idioma regional e testes.
- [x] Apresentar telas e botões apenas na primeira utilização, com áudio português e destaques visuais; manter orientação falada em cada etapa das lições sempre.

- [x] Criar 10 módulos progressivos com 60 lições e 360 expressões reais, priorizando inglês americano nos áudios e expressões.
- [x] Acrescentar contexto de uso às lições e melhorar a apresentação da trilha.
- [x] Adaptar exames aos módulos maiores, mantendo desbloqueio, recuperação e 80% de acerto.
- [x] Atualizar minijogos para usar o vocabulário ampliado.
- [x] Testar regras, navegação, lição avançada e exame completo no navegador.
- [x] Tornar as lições ativas por voz, com cartões claros, confirmação da fala e sem introduções passivas.
- [x] Destacar o idioma exigido junto ao microfone com símbolos fixos.
- [x] Manter o ensino na mesma palavra até acertar, com tolerância de pronúncia; testes continuam avançando após erro.
- [x] Adicionar guia fonético aproximado, áudio normal/pausado e destaque sincronizado das palavras.
- [x] Testar as regras e o fluxo no navegador, com áudio simulado e respostas por teclado.
- [x] Classes (MZ) / Séries (BR), confirmação de respostas quase certas e 2 tentativas por exercício.
- [x] Criar objetos pessoais com quatro itens iniciais, fotos, tradução editável, voz e guia fonético.
- [x] Adicionar aquecimento diário e misturar 1–2 objetos pessoais nas práticas.
- [x] Substituir números das subetapas por temas nomeados em toda a navegação.
- [x] Bloquear o tema seguinte após tropeços até uma rodada de confirmação com 100% sem ajuda.
- [x] Testar regras e fluxos novos no navegador e guardar as alterações.
- [x] Corrigir artigos e transcrições próximas de palavras curtas, com alternativas pessoais separadas por idioma.
- [x] Validar reconhecimento no aquecimento e nas lições com voz simulada e executar todos os 67 testes.
- [x] Tolerância fonética, jogos com curva fácil e revanche, botão Limpar erros, foto opcional, fim de lição suave.
- [x] Modo Diálogo com 4 cenários guiados por voz, sugestões, XP e progresso.
- [x] Diagnóstico fonético por sílaba com dicas nas lições, diálogos e revisão.
- [x] Repetição espaçada local e explicações "Porquê?" por regras, sem IA.
- [x] Missão inicial de vitória, espelho de voz, sons de conquista, combo de fala, tempo falado hoje, jogos casuais de 60s, tom caloroso.
- [x] Celebração ao fim de lições/vitórias com convite "mais 60 segundos" e frases acolhedoras.
- [x] Polimento: feedback sonoro/visual instantâneo em todos os exercícios e jogos, sensação de conquista contínua.
- [x] Integrar a arte oficial em três recortes transparentes, boas-vindas e livro B2 com vocabulário, notas locais e regras.
- [x] Mostrar o mentor nas práticas, combos, celebrações e revisão vazia; verificar em tema claro/escuro, celular e computador. Áudio verificado por chamada en-US, não por escuta real.

- [x] Manter todas as falas de acolhimento e orientação em português, aguardar o carregamento de vozes portuguesas e avisar quando não instaladas; testes e fluxo no navegador com áudio simulado em pt-PT/pt-BR.

## Administração
- [x] Resumos completos, tabela, pesquisa e filtros por país, Classe e atividade.
- [x] Acesso total liberado/gratuito com ação direta por aluno e proteção de administrador.
- [x] Registar acessos na nuvem sem alterar a sincronização do progresso.
- [x] Validar regras, segurança e fluxo do painel: 184 testes, liberação/revogação persistente e proteção contra promoção própria.
- [x] Manter acesso liberado apenas como marcação, sem bloquear prática gratuita.
- [x] Designar mozliberdadefinanceira@gmail.com como administrador — conta confirmada e papel admin atribuído em user_roles.

## Ducma008x
- [x] Automatizar fala, abertura do microfone, acertos e novas tentativas nas lições, com alternativas manuais e pausa.
- [x] Articular em 2D boca, olhos, cabeça, braços e pernas da arte oficial, junto ao microfone; movimento da boca acompanha eventos de fala, não fonemas individuais.
- [ ] Perfil/três quartos verdadeiro — aguarda vista oficial lateral ou modelo 3D; a imagem frontal atual não contém essa vista.
- [x] Validar turnos, recuperação, cancelamento e apresentação: 209 testes; lição autenticada completa com 32 respostas, vitória e progresso após recarregar, em voz simulada. Microfone/áudio em telefone físico não verificados; permissões e desbloqueio inicial do navegador continuam necessários.
- [x] Isolar progresso, objetos e cápsulas por conta e limpar dados no logout.
- [x] Reforçar campos obrigatórios do cadastro e destacar administração para administradores.
- [x] Simplificar o início e recolher a trilha completa numa consulta opcional.
- [x] Destacar a arte oficial de corpo inteiro no cadastro, boas-vindas e vitórias.
- [x] Testar isolamento e validar os fluxos no navegador: 198 testes; conta temporária, gravação sintética, persistência e limpeza no logout, link/painel de administrador e lição completa com progresso recuperado.
- [x] Dar ao NanoLingo espaço de respiro, fundo limpo e presença confiante sem alterar a arte oficial.
- [x] Mãos-livres por padrão: 1 toque para começar, microfone automático, feedback falado e avanço sozinho em lições, treinos, revisão, exames e diálogos.
- [x] Papel de administrador para mozliberdadefinanceira@gmail.com.
- [x] Guias falados nas telas principais com pausar/repetir.
- [x] Convidar amigos: código, link, copiar/partilhar e lista de convidados (pontos pausados).
- [x] Saudação do NanoLingo (balão + voz): primeiro acesso, regresso diário com progresso, regresso após dias ausente; pausar/fechar.

- [x] Lesson audio plays automatically on entry (no tap to hear, speak or continue); fully hands-free word → meaning → mic → praise → next
- [x] Fix stuck microphone (lease/busy) and mute speech (simpler tutor utterances)

## Definições e planos abertos
- [x] Mostrar Básico e Avançado abertos após a Classe 10, antes do idioma de apoio, com vantagens, preços e pagamento.
- [x] Remover o atalho separado “Planos e pagamento” das definições.
- [x] Substituir os controlos confusos por botões diretos para ativar/desativar a voz e as orientações faladas.
- [x] Verificar a página autenticada em celular e computador e executar os testes relevantes.

## Início automático das aulas
- [x] Verificar e corrigir a fala imediata da instrução, significado e pedido de repetição ao começar, mantendo o fluxo sem cliques.
- [x] Testar a sequência de áudio e microfone no navegador e executar os testes de voz; 264 testes passam.

## Hierarquia visual na tela de aprendizagem
- [x] Palavras em inglês e português como destaque absoluto (tipografia gigante), botão "Ouvir" compacto e discreto abaixo da palavra.
- [x] Bloco principal centrado vertical e horizontalmente, sem vazio entre cartões e a zona do microfone, equilibrado em celular e computador.
- [x] Verificar a tela autenticada em celular e computador e correr os testes da lição.
- [x] Cartões empilhados: inglês em cima, português embaixo, palavras grandes; botões de áudio de tamanho natural; conjunto centrado.

## Mentor de Bolso (didática)
- [x] Cenas práticas do dia a dia (cumprimentar alguém, trabalho, quotidiano) no lugar de frases soltas.
- [x] "Dica de ouro": uma única frase curta e direta (formal vs informal, proximidade).
- [x] Áudio claro com pronúncia nativa, com opção normal e lenta.
- [x] Prática ativa e dinâmica logo a seguir à dica.

## Pendente
- [ ] Passo "Agora diz o significado" não pôde ser aberto no browser de teste (sem microfone real no ambiente); layout verificado só por código, com a mesma regra de tamanho dos cartões principais.
- [x] Pedido de admin para ducma0019x@gmail.com cancelado pelo dono; manter apenas Moz Liberdade Financeira.
- [x] Voz pt consistente, microfone mais tolerante
- [x] Espaçamento do painel e Definições

## Primeiro acesso
- [x] Primeiro acesso mostra só o botão de começar a aprender; o resto aparece depois da primeira lição.

## Frases ligadas — atualização isolada
- [x] Acrescentar 108 frases ligadas aos 54 temas dos níveis 2 a 10, só com vocabulário ensinado na própria aula.
- [x] 140 testes de frases, currículo e narração passam; aula 2.2 autenticada concluída em 36 turnos no ecrã de telemóvel com voz simulada, frases finais nos dois sentidos e conclusão persistida. Voz e outros itens pendentes inalterados; teste antigo de teclado falha também isoladamente e fica fora desta atualização.

## Início por nível e promoção individual
- [x] Posicionar cada escolha de boas-vindas na lição 1.1, 1.5, 2.1 ou 4.1, abrir as anteriores para consulta e aplicar a degustação gratuita correta.
- [x] Sortear e fixar preços de 5 em 5 MT apenas para contas diretas, com cronómetro de 10 horas e preços normais após o fim.
- [x] Mostrar a promoção nos planos e no bloqueio, usar o preço individual no pagamento e explicar validade/upgrade nos cartões.
- [x] Testar regras de início, degustação e preço; cadastro público verificado em telemóvel sem erros. O teste antigo de teclado continua a falhar, sem alterações nesta atualização.
- [ ] Verificar cadastro → boas-vindas → lição/bloqueio → preço no pagamento com conta autenticada; bloqueado por duas falhas do serviço de contas temporárias (mint session/create test user).

## Acesso do administrador e voz humana
- [x] Liberar o plano Avançado e abrir todas as Classes para mozliberdadefinanceira@gmail.com, preservando o progresso das lições.
- [x] Priorizar os áudios humanos pré-gravados também em português, com alternativa apenas para textos sem gravação; 34 testes e reprodução real do MP3 verificados no navegador móvel.

## Pacote de nível, WhatsApp e gestão flexível
- [x] Conteúdo inicial de jogos e prática diária pela classe escolhida, sem objetos iniciais não praticados.
- [x] WhatsApp opcional no fim das boas-vindas, edição posterior e acompanhamento detalhado com mensagens editáveis no admin.
- [x] Pagamento negociado com comissão opcional, registros atômicos e acessos temporários ou por faixa de aulas.
- [x] 82 testes direcionados aprovados; cadastro/WhatsApp, jogo e aquecimento Classe 4, pagamento real de teste 100 MT sem comissão, degustação 7 dias e faixa 4.2–4.4 verificados no navegador autenticado em telemóvel e computador. A suíte geral aprovou 448 testes e manteve uma falha antiga de teclado em session.test.tsx, fora deste pacote.

## Página de venda NanoLingo
- [x] Criar página pública com vídeo, mascote original, ondas e contagem até 2027.
- [x] Mostrar preços administrativos MT/R$ por 90 dias e preservar convites/cadastro/login.
- [x] 11 testes passaram; página móvel/desktop sem overflow, vídeo automático, preços reais, convite, login e cadastro real verificados; aluno autenticado abre o painel.

## Proteção do código de convite
- [x] Preservar convite ao alternar login/cadastro e impedir edição de código recebido pelo link.
- [x] 14 testes passaram; alternância, recarregamento e cadastro real enviando código original verificados; entrada manual sem link preservada.

## Migração para este projeto
- [x] Código, páginas, banco, armazenamento, áudios e imagens recriados.
- [ ] Atribuir administrador depois que mozliberdadefinanceira@gmail.com criar conta aqui.
- [ ] Reintroduzir dados de pagamento (M-Pesa, e-Mola, banco, Pix) em Administração › Pagamentos.
- [ ] Importar alunos/progresso antigos se forem exportados.

## Áudio gravado e aulas sem dados móveis
- [x] Remover voz sintética e gravar abertura, transição, bandeiras e feedback; velocidades lentas usam áudio real com tom preservado.
- [x] Remover gravação/auto-confirmação offline obrigatória, preservando reconhecimento local quando disponível e teclado quando não existe.
- [x] Descarregar e conservar as 42 coleções (~216 MB) após cadastro/login, com retoma online; preparar página da primeira aula e mascote antes de abrir.
- [x] Manter guia legível em todas as etapas/exercícios com dicionário fonético para as dez classes.
- [x] Microfone manual por padrão, alternância automática; conta temporária abriu primeira aula só depois de desligar a rede, ouviu áudios locais a 0,6/0,78/1×, respondeu e avançou com reconhecimento simulado, sem síntese.
- [ ] Gravar 15 orientações adicionais (jogos, modo sem microfone, aquecimento, objetos e cápsulas): geração recusada por créditos insuficientes; textos continuam visíveis sem síntese. Lista em `src/lib/pending-audio-prompts.json`.
- [ ] Verificar reconhecimento/qualidade auditiva em telefone físico e reabertura offline na versão publicada: ambiente disponível é pré-visualização sem worker, microfone de teste simulado.

## Origens dos anúncios e parceiros
- [x] Registar visitas anónimas por origem e parceiro; associar cadastro sem alterar autenticação.
- [x] Acrescentar links Meta/TikTok copiáveis e relatórios diários privados para parceiros e administrador.
- [x] 36 testes passaram; cadastro real Meta, deduplicação de recarga, saída TikTok, cópia dos links, bloqueio de leituras diretas e relatório admin negado ao parceiro; painel admin e parceiro verificados em computador e celular com contas de teste.
- [ ] Aplicar e verificar no domínio: depende de novo deploy Cloudflare; históricos anteriores não são recuperados.

## Nova sala de aula da 1ª Classe
- [x] Substituir apenas os 10 temas da 1ª Classe por abertura falada, explicação completa, prática guiada e provinha por imagens/significado sem ajuda.
- [x] Ensinar uso, comparações e conversas de todas as expressões; incluir o artigo "a" no tema Objetos e manter singular/uma ocorrência por cartão.
- [x] Exigir aprovação para abrir o próximo tema, recuperar apenas os erros e agendar revisão curta noutro dia.
- [x] Validar 512 testes, recuperação completa e primeira aula/revisão no navegador móvel.
- [ ] Concluir e publicar o pacote offline das novas narrações; interrompido com os créditos do workspace esgotados.

## Estúdio visual dos 10 temas da 1ª Classe
- [x] Aplicar a legenda profissional palavra a palavra, com destaques, posições por cena e botão ligar/desligar.
- [x] Criar cenários vetoriais leves, desenho com mão/caneta, personagens reativos e transições para todos os temas.
- [x] Manter abertura, explicação, prática, provinha, recuperação, revisão e microfone inalterados; não alterar vozes.
- [x] Testar sincronização, controlos, percurso completo e apresentação móvel/desktop; 523 testes passaram, sem overflow ou erros de página.

## Professor e repetição autónoma — 1ª Classe
- [x] Acrescentar truques de memória ilustrados e orientação de pronúncia americana a todas as expressões e ao artigo a, sem mudar o currículo nem os acessos.
- [x] Inserir repetição de 5/7 segundos sem microfone, com tic-tac e sinal neutro; conservar pausa, replay e modo offline.
- [x] 530 testes passaram (um teste do pacote de voz continua suspenso); testes finais dos controlos passaram. Conta autenticada verificou relógio, pausa/replay, passagem à prática e resposta correta com rede desligada, sem erros/overflow em celular e computador. Áudio simulado: qualidade auditiva/reconhecimento físico não verificados; gravações novas excluídas do pedido e deploy Cloudflare ainda necessário.

## Plano de vozes e sincronização
- [x] Gravar Ava no ensino da 1ª Classe (português -22%, inglês normal), Francisca nos elogios/feedback fora do ensino e preservar Jenny nas falas de parceiros de conversa.
- [x] Alinhar legendas aos tempos reais de cada palavra, cenas ao relógio da gravação e tradução à expressão falada; pausa/replay/offline preservados.
- [x] Completar 56 falas de aprendizagem antes ausentes, 30 versões das orientações pendentes e 6 versões de orientações adicionais de missão/reconhecimento. Restantes classes conservam as gravações existentes; migração geral delas para Ava não foi feita nesta etapa da 1ª Classe.
- [x] 1.130 trechos em 25 coleções, aproximadamente 51 MB com suplementos; 538 testes passaram, nenhum intervalo de legenda inválido. Conta autenticada reproduziu Ava real, pausa/replay, tradução de Hello, áudio em cache offline e missão concluída sem síntese do navegador. Qualidade auditiva em telefone físico não verificada; novo deploy Cloudflare necessário.
