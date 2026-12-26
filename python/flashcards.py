from tkinter import *
import random


def main():
    cards = [
        Card("Яка функція виводить текст на екран?", "print()"),
        Card("Який метод додає елемент у кінець списку?", "append()"),
        ChoiceCard("Якого типу значення 3.5?", "float", ["int", "float", "str"]),
    ]

    app = FlashcardApp(cards)
    app.start_app()


class Card:
    def __init__(self, question, answer):
        self.question = question
        self.answer = answer

    def get_question(self):
        return self.question

    def get_answer(self):
        return self.answer


class ChoiceCard(Card):
    def __init__(self, question, answer, options):
        super().__init__(question, answer)
        self.options = options


class FlashcardApp:
    def __init__(self, cards):
        self.window = Tk()
        self.window.title("Flashcards")
        self.window.geometry("400x350")

        # фон: bg1.png має лежати поруч із програмою
        self.bg_image = PhotoImage(file="bg1.png")
        background = Label(self.window, image=self.bg_image)
        background.place(x=0, y=0, relwidth=1, relheight=1)

        self.cards = cards
        self.current_card = cards[0]
        self.is_question = True

        self.card_label = Label(
            self.window,
            text=self.current_card.get_question(),
            font=("Arial", 18),
            fg="indigo",
            bg="aliceblue",
            padx=5,
            width=25,
            height=5,
            wraplength=320,
            relief="solid",
            borderwidth=3,
        )
        self.card_label.pack(pady=20)

        self.options_row = Frame(self.window)
        self.options_row.pack()

        row = Frame(self.window)
        row.pack(pady=10)

        flip = Button(
            row, text="Flip", font=("Arial", 12), width=8, command=self.flip_card
        )
        flip.pack(side=LEFT, padx=5)

        next_button = Button(
            row, text="Next", font=("Arial", 12), width=8, command=self.next_card
        )
        next_button.pack(side=LEFT, padx=5)

        self.show_card()
        self.window.eval("tk::PlaceWindow . center")

    def start_app(self):
        self.window.mainloop()

    def show_card(self):
        self.is_question = True
        self.card_label.config(text=self.current_card.get_question(), bg="aliceblue")

        for button in self.options_row.winfo_children():
            button.destroy()
        self.options_row.config(height=1)

        if isinstance(self.current_card, ChoiceCard):
            for option in self.current_card.options:
                button = Button(
                    self.options_row,
                    text=option,
                    width=8,
                    command=lambda chosen=option: self.check_answer(chosen),
                )
                button.pack(side=LEFT, padx=5)

    def check_answer(self, chosen):
        if chosen == self.current_card.get_answer():
            self.card_label.config(bg="honeydew")
        else:
            self.card_label.config(bg="mistyrose")

    def next_card(self):
        new_card = random.choice(self.cards)
        while new_card == self.current_card:
            new_card = random.choice(self.cards)
        self.current_card = new_card
        self.show_card()

    def flip_card(self):
        if self.is_question:
            self.card_label.config(text=self.current_card.get_answer(), bg="lavender")
            self.is_question = False
        else:
            self.card_label.config(
                text=self.current_card.get_question(), bg="aliceblue"
            )
            self.is_question = True


main()
