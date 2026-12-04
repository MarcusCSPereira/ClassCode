## Comece por uma situação concreta
Uma prova durou 135 minutos. Dizer “2,25 horas” está matematicamente correto, mas não responde ao formato “horas e minutos”: a parte decimal não representa 25 minutos. Precisamos descobrir quantas horas completas cabem no total e quantos minutos sobram.

Nesta aula, vamos transformar essa ideia em um algoritmo, escolher os operadores corretos e conferir a solução com casos que costumam revelar erros. Pré-requisitos: ler um inteiro, atribuir valores a variáveis e imprimir uma saída.

## Visualize os grupos e a sobra
![135 minutos formam dois grupos completos de 60 e uma sobra de 15. A relação 135 = 60 × 2 + 15 permite conferir o resultado.](/lessons/divisao.svg)

Para um total não negativo `m`, a divisão inteira `m // 60` conta as horas completas. O resto `m % 60` encontra o que não entrou nesses grupos. A resposta deve satisfazer duas condições: `m = 60 * horas + minutos` e `0 <= minutos < 60`.

Essas condições são uma forma de conferir a solução, e não apenas uma fórmula para memorizar. Se a sobra for 75, ainda cabe outra hora; se a recomposição não retornar o total original, alguma operação está errada.

## Resolva um exemplo passo a passo
| Etapa | Operação | Resultado |
| --- | --- | --- |
| Ler a duração | `m = 135` | 135 minutos |
| Contar horas completas | `135 // 60` | 2 |
| Encontrar a sobra | `135 % 60` | 15 |
| Conferir | `60 * 2 + 15` | 135 |

Em Python, `/` produz divisão real, enquanto `//` realiza divisão com arredondamento para baixo. Para entradas não negativas, isso coincide com contar grupos completos. Em C++ e Java, a divisão entre inteiros descarta a parte fracionária. Para números negativos essas regras podem divergir; este problema aceita apenas valores não negativos.

## Escreva a solução e explique cada linha
```python
total = int(input())
horas = total // 60
minutos = total % 60
print(horas, minutos)
```

`input()` lê o texto da entrada e `int()` o transforma em inteiro. As duas variáveis nomeiam grandezas diferentes. `print(horas, minutos)` coloca um espaço entre os números, conforme o enunciado. Não acrescente frases como “a resposta é” quando o avaliador espera apenas os valores.

A solução realiza um número fixo de operações e usa poucas variáveis. Na análise usual com inteiros de tamanho limitado, seu tempo e seu espaço adicional são constantes. Não é necessário criar um laço nem armazenar cada minuto.

## Teste as fronteiras antes de concluir
| Entrada | Saída esperada | O que verifica |
| --- | --- | --- |
| `0` | `0 0` | Ausência de duração |
| `59` | `0 59` | Ainda não completou uma hora |
| `60` | `1 0` | Limite exato de um grupo |
| `61` | `1 1` | Uma unidade após o limite |
| `1000000` | `16666 40` | Maior valor permitido |

Escolha testes pelo comportamento que exercitam. Dez números parecidos não substituem um caso exatamente no limite de uma mudança.

## Entenda os tipos e os erros frequentes
- Usar `total / 60` e imprimir a parte decimal como minutos mistura duas representações de tempo.
- Calcular o resto usando outro divisor torna a recomposição inconsistente.
- Converter para ponto flutuante sem necessidade pode introduzir imprecisão em problemas com inteiros grandes.
- Em C++ e Java, confira os limites antes de multiplicar ou acumular. Um produto pode ultrapassar o tipo mesmo quando cada parcela cabe nele. Use um tipo adequado, como `long long` ou `long`, e faça a operação nesse tipo.

Os inteiros de Python crescem conforme a necessidade de representação, mas isso não elimina limites de memória e tempo. Em qualquer linguagem, a escolha deve seguir as restrições do problema.

## Agora tente sem olhar o exemplo
1. Converta 367 segundos em minutos completos e segundos restantes.
2. Para uma entrada de 120 minutos, quais serão os dois valores? Explique por que o segundo é zero.
3. Adapte a ideia para separar segundos em horas, minutos e segundos. Qual variável representa a sobra depois de retirar as horas?

:::resposta Conferir o raciocínio
367 segundos correspondem a **6 minutos e 7 segundos**, porque `367 = 60 * 6 + 7`.
120 minutos produzem **2 0**: não sobra nenhum minuto após dois grupos completos.
Para três unidades, primeiro calcule `horas = total // 3600` e `restante = total % 3600`; depois use `restante // 60` e `restante % 60`. Não divida o total original por 60 para obter os minutos restantes.
:::

## Leve a ideia para o desafio
Abra **Conversor de minutos**, escreva sua própria solução e teste as fronteiras. Na reflexão, explique o significado de cada operador e apresente a igualdade que permite conferir sua resposta. Antes de avançar, você deve conseguir justificar por que a sobra sempre fica abaixo de 60.
