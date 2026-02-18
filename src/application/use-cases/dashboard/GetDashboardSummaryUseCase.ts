import Role from '../../../domain/entities/Role';
import PgSaleRepository from '../../../infrastructure/repositories/SaleRepository';
import { Scope, DashboardSummary } from '../../../types';

class GetDashboardSummaryUseCase {
  private saleRepository: PgSaleRepository;

  constructor(saleRepository: PgSaleRepository) {
    this.saleRepository = saleRepository;
  }

  async execute(scope: Scope, roleName: string): Promise<DashboardSummary> {
    const [totalSales, salesByDay] = await Promise.all([
      this.saleRepository.getTotalSales(scope),
      this.saleRepository.getSalesByDay(scope, 7),
    ]);

    const summary: DashboardSummary = {
      totalSales,
      salesByDay,
    };

    if (roleName === Role.SUPER_ADMIN) {
      const [totalByAgency, totalByCompany] = await Promise.all([
        this.saleRepository.getTotalByAgency(scope),
        this.saleRepository.getTotalByCompany(scope),
      ]);
      summary.totalByAgency = totalByAgency;
      summary.totalByCompany = totalByCompany;
    } else if (roleName === Role.COMPANY_ADMIN) {
      summary.totalByAgency = await this.saleRepository.getTotalByAgency(scope);
    }

    return summary;
  }
}

export default GetDashboardSummaryUseCase;