import { Request, Response, NextFunction } from 'express';
import GetDashboardSummaryUseCase from '../../../application/use-cases/dashboard/GetDashboardSummaryUseCase';
import { DashboardSummary } from '../../../types';

class DashboardController {
  private getDashboardSummaryUseCase: GetDashboardSummaryUseCase;

  constructor(getDashboardSummaryUseCase: GetDashboardSummaryUseCase) {
    this.getDashboardSummaryUseCase = getDashboardSummaryUseCase;
  }

  async getSummary(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const summary = await this.getDashboardSummaryUseCase.execute(req.scope, req.user.roleName);
      res.json({ data: summary });
    } catch (error) {
      next(error);
    }
  }

  async exportCsv(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const summary: DashboardSummary = await this.getDashboardSummaryUseCase.execute(req.scope, req.user.roleName);
      const fecha = new Date().toISOString().split('T')[0];
      const lines: string[] = [];

      lines.push(`REPORTE DE VENTAS`);
      lines.push(`Generado,${fecha}`);
      lines.push(`Rol,${req.user.roleName}`);
      lines.push(`Usuario,${req.user.email}`);
      lines.push(``);

      lines.push(`RESUMEN GENERAL`);
      lines.push(`Total ventas,$${summary.totalSales.total.toFixed(2)}`);
      lines.push(`Total transacciones,${summary.totalSales.count}`);
      lines.push(``);

      lines.push(`VENTAS POR DÍA (últimos 7 días)`);
      lines.push(`Fecha,Monto total,Transacciones`);
      for (const dia of summary.salesByDay) {
        const fechaDia = new Date(dia.date).toISOString().split('T')[0];
        lines.push(`${fechaDia},$${dia.total.toFixed(2)},${dia.count}`);
      }
      lines.push(``);

      if (summary.totalByAgency) {
        lines.push(`VENTAS POR AGENCIA`);
        lines.push(`Agencia,Monto total,Transacciones`);
        for (const agencia of summary.totalByAgency) {
          lines.push(`${agencia.agencyName},$${agencia.total.toFixed(2)},${agencia.count}`);
        }
        lines.push(``);
      }

      if (summary.totalByCompany) {
        lines.push(`VENTAS POR COMPAÑÍA`);
        lines.push(`Compañía,Monto total,Transacciones`);
        for (const company of summary.totalByCompany) {
          lines.push(`${company.companyName},$${company.total.toFixed(2)},${company.count}`);
        }
      }

      const filename = `reporte_ventas_${fecha}.csv`;
      res.setHeader('Content-Type', 'text/csv; charset=utf-8');
      res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
      res.send(lines.join('\n'));
    } catch (error) {
      next(error);
    }
  }
}

export default DashboardController;
