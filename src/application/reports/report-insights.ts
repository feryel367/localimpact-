import { DomainError } from "@/domain/errors";
import type { Place } from "@/domain/report/catalog";
import { findSimilar } from "@/domain/report/similarity";
import { computeStatistics } from "@/domain/report/statistics";
import { isStaff, type Actor } from "@/domain/user/user";
import type { Clock, ReportReader } from "../ports";

export class FindSimilarReports {
  constructor(private readonly reader: ReportReader) {}

  async execute(draft: { title: string; place: Place }) {
    return findSimilar(draft, await this.reader.openReports());
  }
}

export class GetStatistics {
  constructor(
    private readonly reader: ReportReader,
    private readonly clock: Clock,
  ) {}

  async execute(actor: Actor) {
    if (!isStaff(actor.role)) {
      throw new DomainError("FORBIDDEN", "Le tableau de bord est réservé aux responsables.");
    }
    return computeStatistics(await this.reader.statisticsRows(), this.clock.now());
  }
}

export class GetCampusPulse {
  constructor(private readonly reader: ReportReader) {}

  execute() {
    return this.reader.pulse();
  }
}

export class GetPhoto {
  constructor(private readonly reader: ReportReader) {}

  execute(id: string) {
    return this.reader.photo(id);
  }
}
