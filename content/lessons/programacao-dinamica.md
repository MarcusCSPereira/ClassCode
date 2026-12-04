## Quando a melhor escolha imediata falha
Queremos formar um valor usando o menor número de moedas. Há moedas de valores 1, 5 e 7, em quantidade ilimitada. Para formar 11, pegar a maior moeda disponível leva a `7 + 1 + 1 + 1 + 1`: cinco moedas. Já `5 + 5 + 1` usa apenas três.

Precisamos comparar alternativas que dependem de resultados menores. A **programação dinâmica** resolve cada subproblema uma vez e guarda sua resposta para reutilizá-la. Pré-requisitos: vetores, laços, condições e uma ideia inicial de custo de algoritmos.

## Dê um significado preciso ao estado
Defina `dp[valor]` como a menor quantidade de moedas necessária para formar **exatamente** aquele valor. O estado não representa a moeda escolhida nem o valor acumulado; ele guarda uma quantidade mínima.

O caso base é `dp[0] = 0`: não precisamos de moedas para formar zero. Um valor ainda impossível recebe um marcador de infinito. Se todas as moedas têm valor positivo e o alvo é `x`, `x + 1` funciona como marcador, pois uma solução viável nunca precisa de mais de `x` moedas.

## Descubra a transição pela última moeda
![Para formar 11, as últimas moedas possíveis são 1, 5 e 7. Os estados anteriores são 10, 6 e 4, com custos 2, 2 e 4. Somar uma moeda produz 3, 3 e 5; o menor custo é 3.](/lessons/programacao-dinamica.svg)

Se a última moeda usada tem valor `c`, o restante precisa formar `valor - c`. Quando esse restante é viável, a alternativa custa `dp[valor - c] + 1`. Examinamos todas as moedas que não ultrapassam o valor atual e escolhemos o menor custo.

Essa recorrência é correta porque qualquer solução não vazia tem uma última moeda. Ao considerar todas essas possibilidades, incluímos a última moeda de uma solução ótima. A parte anterior também deve ser ótima para seu valor: caso contrário, poderíamos substituí-la por uma solução menor e melhorar o total.

## Preencha na ordem das dependências
Para moedas positivas, `valor - c` é sempre menor que `valor`. Por isso, podemos preencher de 1 até o alvo e consultar somente estados já resolvidos.

| Valor | Quantidade mínima, usando moedas 1, 5 e 7 | Uma forma de obter |
| --- | --- | --- |
| 0 | 0 | Não usar moedas |
| 4 | 4 | `1 + 1 + 1 + 1` |
| 5 | 1 | `5` |
| 6 | 2 | `5 + 1` |
| 7 | 1 | `7` |
| 10 | 2 | `5 + 5` |
| 11 | 3 | `5 + 5 + 1` |

Na posição 11, escolher a última moeda 1 consulta `dp[10]`, e escolher 5 consulta `dp[6]`. Ambas levam a três moedas. Escolher 7 consulta `dp[4]` e leva a cinco. Não basta escolher a maior moeda; precisamos comparar os custos completos.

## Escreva a solução completa
```python
def minimo_moedas(moedas, alvo):
    infinito = alvo + 1
    dp = [infinito] * (alvo + 1)
    dp[0] = 0
    for valor in range(1, alvo + 1):
        for moeda in moedas:
            if moeda <= valor and dp[valor - moeda] != infinito:
                dp[valor] = min(dp[valor], dp[valor - moeda] + 1)
    return -1 if dp[alvo] == infinito else dp[alvo]

n, alvo = map(int, input().split())
moedas = list(map(int, input().split()))
print(minimo_moedas(moedas, alvo))
```

Para `n` moedas e alvo `x`, o algoritmo faz até `n * x` comparações: tempo `O(n x)` e espaço `O(x)`. Essa conta precisa ser confrontada com os limites. Se o alvo puder ser enorme, alocar uma posição por unidade talvez não seja viável.

O código supõe moedas estritamente positivas e disponibilidade ilimitada, como no desafio. Uma moeda zero criaria uma dependência do estado com ele mesmo. Com moedas negativas, a ordem crescente deixa de justificar o preenchimento. Se cada moeda só puder ser usada uma vez, o modelo também muda.

## Diferencie resposta mínima de quantidade de maneiras
`dp[valor]` guarda o número mínimo de moedas, não a quantidade de combinações que formam esse valor. Trocar `min` por uma soma muda o significado do estado e exige discutir se a ordem das moedas conta. Não reutilize um código de programação dinâmica sem conferir o que cada posição representa.

Para recuperar quais moedas compõem uma solução, podemos guardar, junto do melhor custo, qual moeda fez esse custo melhorar. Partindo do alvo, subtraímos a moeda guardada até chegar a zero. Isso é uma ampliação; o desafio atual solicita apenas a quantidade mínima.

## Teste o caso vazio e o impossível
| Moedas | Alvo | Resposta | Justificativa |
| --- | --- | --- | --- |
| `[1, 5, 7]` | 0 | 0 | Caso base |
| `[2, 4]` | 3 | -1 | Toda soma dessas moedas é par |
| `[2, 4]` | 6 | 2 | `2 + 4` |
| `[1, 5, 7]` | 11 | 3 | Guloso da maior moeda falha |
| `[3]` | 9 | 3 | Reutilização da mesma moeda |

Inicializar todas as posições com zero faria valores impossíveis parecerem gratuitos. Esquecer `dp[0] = 0` impediria começar qualquer construção. Esses dois erros aparecem com testes pequenos.

## Confira se o estado realmente faz sentido
1. Com moedas 2 e 5, qual é a resposta para o alvo 7? Qual estado é consultado se a última moeda for 5?
2. Por que imprimir o marcador de infinito não é a saída correta para um valor impossível?
3. O que permite preencher da esquerda para a direita?

:::resposta Conferir o raciocínio
O alvo 7 usa **duas moedas**, 2 e 5. Se a última moeda for 5, consultamos `dp[2] = 1` e acrescentamos uma moeda.
O infinito é apenas uma representação interna de impossibilidade. O enunciado pede **-1**, então a resposta precisa ser convertida.
Todas as moedas são positivas. Assim, cada dependência `valor - moeda` aponta para uma posição menor, já calculada.
:::

## Aplique o modelo ao desafio
Resolva **Troco com menos moedas**. Escreva primeiro uma frase para o estado, outra para o caso base e outra para a transição. Depois, explique por que a ordem dos laços atende às dependências. Na reflexão, mostre a entrada que derruba a escolha gulosa e como a tabela encontra uma alternativa melhor.
