## Escolha pela operação que o problema pede
Guardar valores é só uma parte do problema. Precisamos saber **qual valor será consultado ou removido em seguida**. A última ação feita? A pessoa que chegou primeiro? A frequência de um item? Essas perguntas conduzem a estruturas diferentes.

Vamos comparar pilha, fila e mapa e aplicar a escolha à validação de delimitadores. Pré-requisitos: vetores, laços, condições e funções. O objetivo não é decorar nomes, mas relacionar o comportamento exigido às operações disponíveis.

## Compare três formas de organizar a mesma informação
![A pilha retira primeiro o último item inserido; a fila retira primeiro o item mais antigo; o mapa associa cada chave ao seu valor, como uma frequência.](/lessons/estruturas.svg)

| Necessidade | Estrutura | Exemplo |
| --- | --- | --- |
| Retomar o último item ainda pendente | Pilha | Fechar parênteses; desfazer uma ação |
| Respeitar a ordem de chegada | Fila | Simular atendimento; explorar um grafo por camadas |
| Consultar informação por chave | Mapa | Contar ocorrências; relacionar nome e pontuação |
| Verificar se um valor já apareceu | Conjunto | Eliminar repetidos; testar pertencimento |

Uma pilha segue “último a entrar, primeiro a sair”. Uma fila segue “primeiro a entrar, primeiro a sair”. Um mapa não se define por uma ordem de retirada: ele permite procurar o valor associado a uma chave.

## Por que delimitadores pedem uma pilha?
Considere `{[()]}`. Quando encontramos `)`, a abertura que deve ser fechada é a mais recente, `(`. A abertura `{` precisa esperar todas as estruturas internas terminarem. Uma fila retiraria o símbolo mais antigo e quebraria esse aninhamento.

| Símbolo lido | Ação | Pilha, da base para o topo |
| --- | --- | --- |
| `{` | Empilhar abertura | `{` |
| `[` | Empilhar abertura | `{ [` |
| `(` | Empilhar abertura | `{ [ (` |
| `)` | Conferir e retirar `(` | `{ [` |
| `]` | Conferir e retirar `[` | `{` |
| `}` | Conferir e retirar `{` | Vazia |

O invariante é: a pilha guarda as aberturas ainda não fechadas, na ordem em que apareceram. O topo identifica qual delas deve ser fechada primeiro.

## Transforme a regra em código
```python
def balanceados(texto):
    abertura = {')': '(', ']': '[', '}': '{'}
    pilha = []
    for simbolo in texto:
        if simbolo in '([{':
            pilha.append(simbolo)
        elif simbolo in abertura:
            if not pilha or pilha[-1] != abertura[simbolo]:
                return False
            pilha.pop()
        else:
            return False
    return not pilha

texto = input().strip()
print('SIM' if balanceados(texto) else 'NAO')
```

Há duas verificações durante um fechamento: deve existir uma abertura pendente e seu tipo precisa corresponder. A verificação final também importa: uma sequência como `((` não produz conflito durante a leitura, mas deixa aberturas sem fechamento.

O código acima aceita somente os seis delimitadores. Se outro enunciado permitir letras entre eles, será necessário definir se essas letras devem ser ignoradas. Não altere o domínio da entrada sem ler as condições do problema.

## Use fila e mapa quando a pergunta mudar
Para uma fila eficiente em Python, use `deque`:

```python
from collections import deque
fila = deque(['Ana', 'Bia', 'Caio'])
primeira = fila.popleft()  # Ana é atendida primeiro
fila.append('Davi')
```

Remover o primeiro elemento de uma lista com `pop(0)` exige deslocar os restantes. A fila com `deque` evita esse deslocamento nas operações das extremidades. Em uma busca em largura, enfileirar os vizinhos permite explorar por distância em um grafo sem pesos.

Já para contar as ocorrências de `[4, 2, 4, 4, 2]`, o mapa associa `4` a `3` e `2` a `2`:

```python
frequencia = {}
for valor in [4, 2, 4, 4, 2]:
    frequencia[valor] = frequencia.get(valor, 0) + 1
```

As consultas em um dicionário de Python têm custo médio constante, não uma garantia de pior caso para qualquer situação. Estruturas ordenadas, como `map` em C++, têm outras propriedades. Escolha conforme as operações e os limites do problema.

## Teste onde uma interpretação errada aparece
- `([)]` tem a mesma quantidade de aberturas e fechamentos, mas **não** está balanceado. Contar símbolos sem conferir a ordem não resolve.
- `]` tenta fechar uma estrutura inexistente. A pilha vazia precisa ser verificada antes de consultar o topo.
- `(()` termina com uma abertura pendente. Não basta verificar somente os fechamentos.
- Em uma fila, testar três chegadas e uma retirada distingue o comportamento de uma pilha.

A validação percorre `n` símbolos uma vez: tempo `O(n)`. No pior caso, todas as posições são aberturas, exigindo `O(n)` espaço na pilha.

## Escolha e justifique
1. Um editor precisa desfazer a última alteração. Qual estrutura representa essa ordem?
2. Um atendimento segue a ordem de chegada. Qual item sai após inserir A, B e C?
3. Você precisa saber quantas vezes cada número apareceu. Guardar somente um conjunto é suficiente?

:::resposta Conferir a escolha
O histórico de desfazer pode usar uma **pilha**, pois a última alteração é a primeira a ser revertida.
O atendimento usa uma **fila** e retira **A** primeiro. Uma pilha retiraria C.
O conjunto informa se um número apareceu, mas não guarda quantas vezes. Use um **mapa de frequências** quando a quantidade faz parte da resposta.
:::

## Aplique a estrutura ao desafio
Resolva **Parênteses balanceados** e construa pelo menos um teste que tenha contagens corretas e ordem errada. Na reflexão, explique o significado do topo da pilha em cada fechamento. Como ampliação, compare com a fila usada para percorrer **Componentes conexas** em outra turma ou atividade autorizada.
