## Uma boa escolha local precisa de justificativa
Imagine uma sala que recebe uma palestra por vez. Cada proposta ocupa um intervalo `[início, fim)`, e queremos assistir ao maior número de palestras sem sobreposição. A duração individual não é o objetivo: estamos maximizando a quantidade de atividades escolhidas.

Uma estratégia **gulosa** escolhe uma opção e segue adiante sem voltar atrás. Isso pode simplificar muito a solução, mas a intuição sozinha não demonstra que ela é correta. Nesta aula, vamos testar regras candidatas e justificar a escolha pelo menor horário de término. Pré-requisitos: ordenação, intervalos e análise de laços.

## Enxergue a compatibilidade na linha do tempo
![As atividades A [1, 3), C [3, 6) e D [6, 8) podem ser realizadas em sequência. B [2, 5) conflita com A e C. Terminar cedo deixa espaço para as próximas escolhas.](/lessons/gulosos.svg)

Nos intervalos semiabertos, uma atividade que começa exatamente quando a anterior termina é compatível. Portanto, A `[1, 3)` e C `[3, 6)` podem ser escolhidas juntas. Usar uma comparação estrita de início maior que fim rejeitaria essa combinação válida.

## Tente quebrar a regra antes de programar
A regra “escolher quem começa primeiro” falha com `[0, 10)`, `[1, 2)`, `[2, 3)` e `[3, 4)`. A primeira ocupa toda a faixa; escolher as outras três produz uma resposta melhor.

A regra “escolher a atividade mais curta” também pode falhar. Em `[0, 3)`, `[2, 4)` e `[3, 6)`, escolher `[2, 4)` bloqueia as duas outras. A solução com `[0, 3)` e `[3, 6)` tem duas atividades, mesmo sem usar a mais curta.

Esses exemplos mostram o valor de um contraexemplo: basta uma entrada válida em que a regra falhe para descartar sua correção geral. Não é preciso testar milhares de entradas aleatórias para perceber o problema.

## Faça a escolha que deixa mais espaço adiante
Ordene as atividades por horário de término. Percorra essa ordem e escolha cada atividade cujo início seja maior ou igual ao fim da última selecionada.

| Atividade, em ordem de término | Último fim antes da decisão | Decisão |
| --- | --- | --- |
| A `[1, 3)` | Nenhuma atividade | Selecionar; último fim vira 3 |
| B `[2, 5)` | 3 | Recusar: começa antes de 3 |
| C `[3, 6)` | 3 | Selecionar; último fim vira 6 |
| D `[6, 8)` | 6 | Selecionar; último fim vira 8 |

O resultado é A, C e D: três atividades. A ordem de leitura original da entrada não precisa coincidir com a ordem em que serão realizadas.

## Entenda o argumento de troca
Considere uma solução ótima e chame sua primeira atividade de O. Seja G a atividade que termina mais cedo entre todas as opções. Como G termina no máximo no mesmo instante que O, trocar O por G não impede nenhuma atividade que acontecia depois de O.

A solução modificada continua viável, mantém a mesma quantidade de atividades e começa pela escolha gulosa. Depois dessa primeira escolha, resta exatamente o mesmo tipo de problema: selecionar o máximo de atividades que começam a partir do fim de G. Repetir o argumento justifica as escolhas seguintes.

Perceba o que foi demonstrado: **existe** uma solução ótima que começa pela escolha gulosa. Não afirmamos que toda solução ótima precisa escolher G nem que atividades de menor término são sempre melhores em qualquer problema.

## Implemente a regra demonstrada
```python
n = int(input())
atividades = [tuple(map(int, input().split())) for _ in range(n)]
atividades.sort(key=lambda atividade: atividade[1])

quantidade = 0
ultimo_fim = None
for inicio, fim in atividades:
    if ultimo_fim is None or inicio >= ultimo_fim:
        quantidade += 1
        ultimo_fim = fim
print(quantidade)
```

O valor `None` indica que ainda não escolhemos uma atividade. Depois de uma seleção, `ultimo_fim` representa o término da última atividade aceita. A ordenação custa `O(n log n)` e o percurso custa `O(n)`; guardar a entrada usa `O(n)` espaço. Em Python, a ordenação também pode utilizar memória auxiliar linear.

## Reconheça os limites da solução
- Se cada atividade tiver uma recompensa diferente e o objetivo for maximizar o valor total, contar atividades já não resolve o problema. O argumento anterior não preserva a recompensa ao fazer a troca.
- Se os intervalos forem fechados em ambas as pontas, compartilhar um extremo pode representar conflito. A comparação deve seguir a convenção do enunciado.
- Ordenar apenas pelo início não implementa a regra demonstrada.
- É preciso atualizar `ultimo_fim` somente ao selecionar uma atividade. Uma opção recusada não muda a última escolha válida.

## Explique antes de consultar
1. As atividades `[2, 4)` e `[4, 5)` são compatíveis? Qual comparação decide isso?
2. Por que trocar a primeira atividade ótima pela de menor término não reduz a quantidade de opções futuras?
3. Se uma atividade longa valer 100 pontos e duas curtas valerem 1 ponto cada, maximizar quantidade também maximiza recompensa?

:::resposta Conferir a justificativa
Sim. Com intervalos semiabertos, o início da segunda pode ser **igual** ao término da primeira; a condição é `inicio >= ultimo_fim`.
A atividade de menor término libera a sala tão cedo quanto a primeira atividade da solução ótima, ou antes. Toda atividade que cabia depois continua cabendo.
Não. Duas atividades podem ter maior quantidade e menor recompensa. O objetivo mudou, então a prova e o algoritmo precisam ser reconsiderados.
:::

## Aplique a prova ao programa
Resolva **Seleção de atividades**. Além do exemplo, teste atividades adjacentes, intervalos encaixados e atividades fora de ordem na entrada. Na reflexão, apresente um contraexemplo para uma regra errada e explique por que ele não derruba a regra do menor término.
