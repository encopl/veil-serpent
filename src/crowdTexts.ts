/** Co mówią do siebie uczniowie mijani w spacerze (2.8.0). Nic nie dają i niczego nie zmieniają. Najwyżej około 60 znaków, bo mieszczą się w dymku. */
export const CHAT={
 morning:['Gdzie mój drugi but?','Znowu owsianka. Trzeci dzień z rzędu.','Sowa usiadła mi w dżemie.','Schody dziś współpracują. Podejrzane.'],
 noon:['Kto zabrał półmisek z pieczenią?','Siadaj, zanim puree się skończy.','Duch przeszedł mi przez zupę.','Ten puchar sam się dolewa!'],
 afternoon:['Mam dwie stopy pergaminu, a brakuje trzeciej.','Chodź, zajmiemy miejsce nad jeziorem.','Ona naprawdę zamieniła żabę w czajnik.','Flitwick spadł z książek. Nic mu nie jest.'],
 evening:['Jeszcze jedna partia i idę spać.','Hasło się zmieniło. Znowu.','Ciszej, prefekt idzie.','Ktoś słyszał szepty w ścianie czy tylko ja?'],
 weekend:['Sobota! Nikt mnie nie zmusi do esejów.','Idziesz do wsi? Weź mi coś od Zonka.','Dziś nawet portrety śpią dłużej.'],
 halloween:['Te dynie na mnie patrzą.','W zeszłym roku nietoperz wpadł do ponczu.','Nick zaprasza na rocznicę śmierci. Co się na to zakłada?'],
 yule:['Zbroje śpiewają kolędy. Nie znają słów.','Zostajesz na święta? Będzie cicho.','Ktoś zaczarował jemiołę. Chodź szybciej.'],
 exams:['Nie pytaj mnie o daty. Nie dziś.','Śniło mi się, że pióro pisało beze mnie.','Jeszcze tydzień i jezioro!'],
 snow:['Kto rzucił tę śnieżkę?','Nie czuję palców, ale było warto.']
} as const;
export type Topic=keyof typeof CHAT;
