# Simulador Pista 36

Simulador de descolagem e pouso em 3D que roda no navegador, sem instalação. Um monomotor, uma ilha e uma pista de 1500 m.

## Rodar

Abra `index.html` no navegador, ou sirva a pasta:

```
python3 -m http.server 8000
```

e entre em http://localhost:8000. É preciso internet para carregar o Three.js e a fonte.

## O que tem

- Três exercícios: descolagem, pouso e circuito completo, com vento calmo, lateral ou com rajadas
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
| Z / X | Alcance do radar |
| I | Instrumentos digitais ou ponteiros |
| Q / E | Olhar à esquerda / direita |
| C, P, R, M | Câmera, pausa, recomeçar, som |

Com rato ou toque, arraste o manche e a potência no próprio painel e clique nos botões.

## Estrutura

| Ficheiro | Conteúdo |
|---|---|
| `js/base.js` | Funções comuns e gravação de preferências |
| `js/relevo.js` | Forma da ilha e posição da pista |
| `js/fisica.js` | Aerodinâmica, motor, trem de pouso e vento |
| `js/exercicios.js` | Rotas, avaliação e acidentes |
| `js/instrutor.js` | Mensagens de ajuda e alerta de terreno |
| `js/cena.js` | Céu, mar, terreno, pista, árvores e nuvens |
| `js/aviao.js`, `js/cabine.js` | Modelos do avião e do interior |
| `js/painel.js` | Disposição do painel e comandos clicáveis |
| `js/vista.js` | Câmeras e desenho de cada quadro |
| `js/ponteiros.js`, `js/digital.js`, `js/navegacao.js` | Instrumentos, ILS e radar |
| `js/analise.js` | Gráficos do fim do voo |
| `js/som.js`, `js/comandos.js`, `js/principal.js` | Som, entradas e ciclo principal |

Os scripts são simples e partilham o mesmo âmbito, por isso a ordem em `index.html` importa. Não há etapa de compilação.

## Teste

`testes/pouso.py` faz um pouso com piloto automático e confirma que o avião para na pista:

```
pip install playwright && playwright install chromium
python3 testes/pouso.py
```

O voo é simplificado e não serve como treino de pilotagem.
