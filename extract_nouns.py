import sys
from janome.tokenizer import Tokenizer

def extract_nouns(text):
    tokenizer = Tokenizer()
    nouns = [token.base_form for token in tokenizer.tokenize(text) if token.part_of_speech.startswith('名詞')]
    return nouns

if __name__ == '__main__':
    text = sys.argv[1]
    nouns = extract_nouns(text)
    print(','.join(nouns))
