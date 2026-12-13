export type Car = {
  make: string;
  model: string;
  year: number;
  engine: string;
  odometerKm: number;
};

export type ServiceTask = {
  id: string;
  title: string;
  /** Przebieg przy ostatnim wykonaniu. */
  lastDoneKm: number;
  /** Co ile km powtarzać czynność. */
  intervalKm: number;
};

/** Przebieg z jednego dnia tygodnia. */
export type MileageDay = {
  /** Krótka etykieta dnia, np. "Pn". */
  label: string;
  km: number;
};

/** Zadanie przeliczone względem aktualnego przebiegu. */
export type ScheduledTask = ServiceTask & {
  dueAtKm: number;
  /** Ujemne = po terminie. */
  kmLeft: number;
  /** 0–1: jaka część interwału już minęła. */
  progress: number;
};
