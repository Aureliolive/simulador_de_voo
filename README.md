# Simulador Pista 36

Simulador de decolagem e pouso em 3D que roda no navegador, sem instalação. Um monomotor a hélice ou um jato bimotor, em dois aeroportos: Fortaleza (Pinto Martins, pista 13) e uma ilha imaginária.


## Jogar pelo GitHub

O jogo é uma página estática e funciona no GitHub Pages. Em **Settings → Pages**, escolha **Deploy from a branch**, depois `main` e `/ (root)`, e salve. O endereço fica https://aureliolive.github.io/simulador_de_voo/ e se atualiza a cada envio para `main`.

## Rodar

Abra `index.html` no navegador, ou sirva a pasta:

```
python3 -m http.server 8000
```

e entre em http://localhost:8000. É preciso internet para carregar o Three.js e a fonte.

## O que tem

- Fortaleza com pista, táxis, terminal, ruas, lagoas e litoral nas posições reais
- Dia, pôr do sol e noite, com a pista e a cidade iluminadas
- Dois aviões com física própria; o jato tem trem recolhível e inversão de empuxo ao travar
- Três exercícios: decolagem, pouso e circuito completo, com vento calmo, lateral ou com rajadas
- Cabine em 3D com todos os comandos no painel: manche, potência, flaps, leme, freio, câmera, som e pausa
- Ecrã de voo com agulhas de ILS, indicador ILS clássico, DME e PAPI
- Radar de relevo com alcance de 1, 2 e 4 NM e alerta de terreno
- Análise no fim do voo: rampa, eixo da pista, velocidade, altitude e percurso

## Comandos

| Tecla | Ação |
|---|---|
| Setas | Manche (↓ sobe o nariz) |
| W / S | Mais / menos potência |
| A / D | Leme |
| F / V | Baixar / recolher flaps |
| Espaço | Freios |
| G | Trem de pouso do jato |
| B | Ver o painel de perto |
| Z / X | Alcance do radar |
| I | Instrumentos digitais ou ponteiros |
| Q / E | Olhar à esquerda / direita |
| C, P, R, M | Câmera, pausa, recomeçar, som |

Com rato ou toque, arraste o manche e a potência no próprio painel e clique nos botões.

## Estrutura

| Ficheiro | Conteúdo |
|---|---|
| `js/base.js` | Funções comuns e gravação de preferências |
| `js/relevo.js` | Lista de aeroportos (`LOCAIS`) e forma da ilha |
| `js/aeronaves.js` | Massa, velocidades e coeficientes de cada avião |
| `js/luz.js` | Hora do dia, luzes da pista e da cidade |
| `js/fisica.js` | Aerodinâmica, motor, trem de pouso e vento |
| `js/exercicios.js` | Rotas, avaliação e acidentes |
| `js/instrutor.js` | Mensagens de ajuda e alerta de terreno |
| `js/cena.js` | Céu, mar, nuvens, pista e cenário da ilha |
| `js/cidades.js` | Cenário de Fortaleza |
| `dados/fortaleza.js` | Mapa de Fortaleza já convertido para metros |
| `ferramentas/gerar_fortaleza.py` | Como esse mapa foi gerado |
| `js/aviao.js`, `js/cabine.js` | Modelos dos dois aviões (casco por secções, asas por perfis, pintura no sombreador) e cabine compacta para telemóvel |
| `js/cabine-helice.js` | Cabine do avião a hélice: mostradores redondos, ecrã central e manches |
| `js/cabine-jato.js` | Cabine do jato: seis ecrãs, faixa de comandos, motores e painel superior |
| `js/painel.js` | Disposição do painel e comandos clicáveis |
| `js/vista.js` | Câmeras e desenho de cada quadro |
| `js/ponteiros.js`, `js/digital.js`, `js/navegacao.js` | Instrumentos, ILS e radar |
| `js/analise.js` | Gráficos do fim do voo |
| `js/som.js`, `js/comandos.js`, `js/principal.js` | Som, entradas e ciclo principal |

Os scripts são simples e partilham o mesmo âmbito, por isso a ordem em `index.html` importa. Não há etapa de compilação.

## Teste

`testes/pouso.py` faz um pouso com piloto automático e confirma que o avião para na pista. Use `python3 testes/pouso.py ilha` para testar a ilha:

```
pip install playwright && playwright install chromium
python3 testes/pouso.py
```

A opção "Gráficos leves" no menu reduz casas, árvores e resolução em aparelhos mais lentos.

O voo é simplificado e não serve como treino de pilotagem.

## Dados de Fortaleza

Ruas, água, matas, pátios e terminal vêm do OpenStreetMap, © colaboradores do OpenStreetMap, sob a licença [ODbL 1.0](https://www.openstreetmap.org/copyright). O ficheiro `dados/fortaleza.js` é uma base derivada e segue a mesma licença: mantenha a atribuição se o reutilizar. As coordenadas da pista vêm do [OurAirports](https://ourairports.com/data/), em domínio público.

O relevo é aproximado, sem levantamento. Casas, prédios, árvores e aviões estacionados são gerados ao longo das ruas reais e não representam construções existentes.

## Acrescentar um aeroporto

1. Junte uma entrada a `LOCAIS` em `js/relevo.js` com elevação, medidas da pista e rumo magnético.
2. Escreva uma função que monta o cenário, como `mundoFortaleza`, e chame-a em `abrirMundo` (`js/cena.js`).
3. Acrescente a opção "Aeroporto" em `index.html`.

## Novidades

- **Recife** (pista 18, 3.007 m) com ruas, rios, mangue e aeroporto do OpenStreetMap. `ferramentas/gerar_recife.py` gera `dados/recife.js`, que só é carregado quando faz falta.
- **Voo completo** entre cidades: decolagem, cruzeiro resumido no mapa e chegada (`js/viagem.js`).
- **Clima**: chuva, neblina e temporal (`js/clima.js`).
- **Piloto automático do jato**, torre e avisos falados com a voz do navegador (`js/radio.js`). Tecla T.
- **Emergências** e **missões** com estrelas (`js/emergencias.js`), **tráfego** (`js/trafego.js`) e **replay** (`js/replay.js`).
- **Monomotor digital**: treinador de 180 HP com duas telas, mostradores de reserva e piloto automático (`js/cabine-digital.js`). Desenho próprio, sem marcas.
- **Desempenho** (`js/desempenho.js`): só desenha o que a câmera vê, usa formas simples ao longe e ajusta a resolução sozinho.
