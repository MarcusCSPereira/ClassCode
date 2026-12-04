## Encontrar um valor não é encontrar sua primeira ocorrência
No vetor ordenado `[1, 2, 4, 4, 4, 7, 9]`, uma busca que para ao encontrar 4 pode devolver o índice 3. O valor existe nessa posição, mas a primeira ocorrência está no índice 2. Precisamos definir com precisão o que estamos procurando.

O **limite inferior** é a primeira posição cujo valor é maior ou igual ao alvo. Ele também representa o lugar em que poderíamos inserir o alvo sem quebrar a ordenação. Nesta aula, os índices começam em zero. Pré-requisitos: vetores ordenados, comparações e intervalos.

## Veja o intervalo diminuir
![Para buscar a primeira ocorrência de 4, o intervalo começa em [0, 7), passa por [0, 3) e [2, 3) e termina na posição 2. Encontrar um 4 no meio não encerra a busca.](/lessons/busca-binaria.svg)

Usaremos um intervalo com extremo direito exclusivo: `[esquerda, direita)`. No início, ele é `[0, n)`. A posição `n` não é um índice válido do vetor, mas é uma resposta válida para o limite inferior quando todos os elementos são menores que o alvo.

## Declare o que cada lado já garante
- Todos os elementos antes de `esquerda` são menores que `alvo`.
- Todos os elementos a partir de `direita` são maiores ou iguais a `alvo`.
- O intervalo entre os limites ainda não foi decidido.

Se `v[meio] < alvo`, o meio e tudo à sua esquerda podem ser descartados: fazemos `esquerda = meio + 1`. Caso contrário, o meio ainda pode ser a primeira posição desejada; fazemos `direita = meio`. Assim, não perdemos uma ocorrência que possa estar antes de outra já encontrada.

## Simule uma busca com repetidos
| Esquerda | Direita | Meio | Valor no meio | Próxima decisão |
| --- | --- | --- | --- | --- |
| 0 | 7 | 3 | 4 | Direita recebe 3 |
| 0 | 3 | 1 | 2 | Esquerda recebe 2 |
| 2 | 3 | 2 | 4 | Direita recebe 2 |
| 2 | 2 | — | — | Parar; limite inferior é 2 |

O meio deixa de pertencer à parte desconhecida em ambas as decisões. Isso faz o intervalo diminuir e garante que o laço termine. Misturar essas regras com um intervalo fechado `[l, r]` é uma fonte frequente de erros.

## Implemente e depois confira a existência
```python
def primeira_ocorrencia(v, alvo):
    esquerda, direita = 0, len(v)
    while esquerda < direita:
        meio = esquerda + (direita - esquerda) // 2
        if v[meio] < alvo:
            esquerda = meio + 1
        else:
            direita = meio
    if esquerda < len(v) and v[esquerda] == alvo:
        return esquerda
    return -1

n, alvo = map(int, input().split())
valores = list(map(int, input().split()))
print(primeira_ocorrencia(valores, alvo))
```

A verificação final tem duas partes. Primeiro, a posição precisa estar dentro do vetor. Depois, o valor nessa posição precisa ser igual ao alvo: o limite inferior também pode apontar para um valor maior. A ordem das condições evita acessar `v[n]`.

Em Python, a biblioteca oferece `bisect_left`. Em C++, existe `lower_bound`. Antes de usar essas funções, explique o contrato que elas cumprem e lembre que uma posição de inserção não garante a presença do valor.

## Use casos que separem as interpretações
| Vetor e alvo | Limite inferior | Primeira ocorrência |
| --- | --- | --- |
| `[1, 2, 4, 4, 4, 7, 9]`, alvo 4 | 2 | 2 |
| Mesmo vetor, alvo 5 | 5 | -1 |
| Mesmo vetor, alvo 10 | 7 | -1 |
| `[4, 4, 4]`, alvo 4 | 0 | 0 |
| `[5]`, alvo 5 | 0 | 0 |

A busca exige ordenação compatível com a comparação. Ordenar uma entrada arbitrária pode mudar o significado dos índices: se o problema pede a posição original, não basta ordenar e devolver o novo índice.

A cada decisão, a parte desconhecida cai aproximadamente pela metade. A busca usa `O(log n)` comparações e `O(1)` espaço adicional. Ler os `n` valores continua custando `O(n)`; a busca rápida não elimina esse custo.

## Preveja a próxima decisão
1. No vetor `[2, 4, 4, 8]`, qual é o limite inferior de 3? Esse valor está presente?
2. Por que usar `esquerda = meio` quando o meio é menor que o alvo pode causar repetição infinita?
3. O que deve acontecer quando o alvo é maior que todos os elementos?

:::resposta Conferir os limites
O limite inferior de 3 é **1**, mas 3 não está presente: `v[1]` vale 4.
Quando resta um único candidato, `meio` pode ser igual a `esquerda`. Atribuir o mesmo valor não reduz o intervalo; `meio + 1` descarta a posição já examinada.
O limite inferior será **n**. A busca por igualdade retorna **-1** e não acessa o vetor nessa posição.
:::

## Observe no laboratório e transfira a ideia
Abra o laboratório de busca binária para acompanhar o descarte de intervalos. Ele demonstra a busca por igualdade; compare seu ponto de parada com o limite inferior estudado aqui. Depois, resolva **Primeira ocorrência no vetor** e explique, na reflexão, por que encontrar um valor igual não era suficiente. **K-ésimo menor elemento** complementa a prática de ordenação e índices.
