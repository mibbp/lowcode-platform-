import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

async function main() {
  console.log('Cleaning up old demo data...');
  const dsAll = await prisma.dataSource.findMany({ where: { name: 'GitHub Search API' } });
  for (const ds of dsAll) {
    await prisma.dataSource.delete({ where: { id: ds.id } });
  }

  const pAll = await prisma.pageConfig.findMany({ where: { name: 'Interactive Search Demo' } });
  for (const p of pAll) {
    await prisma.pageConfig.delete({ where: { id: p.id } });
  }

  console.log('Creating Data Source...');
  const ds = await prisma.dataSource.create({
    data: {
      name: 'GitHub Search API',
      type: 'API',
      config: JSON.stringify({
        url: 'https://api.github.com/search/users?q={{kw}}',
        method: 'GET'
      })
    }
  });

  console.log('Creating Page Configuration...');
  const tableId = "comp-table-demo";
  const inputId = "comp-input-demo";
  const buttonId = "comp-button-demo";

  const components = [
    {
      id: inputId,
      type: 'input',
      label: '输入 GitHub 用户名关键字',
      x: 50,
      y: 100,
      bindKey: 'kw'
    },
    {
      id: buttonId,
      type: 'button',
      label: '搜索并重载表格',
      x: 350,
      y: 100,
      actionType: 'RELOAD',
      actionTargetId: tableId
    },
    {
      id: tableId,
      type: 'table',
      label: 'GitHub 用户列表',
      x: 50,
      y: 180,
      dataSourceId: ds.id
    }
  ];

  await prisma.pageConfig.create({
    data: {
      name: 'Interactive Search Demo',
      type: 'DASHBOARD',
      schema: JSON.stringify(components)
    }
  });

  console.log('✅ 交互式 Demo 页面与数据源已成功注入数据库！');
}

main()
  .catch(e => {
    console.error(e);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
