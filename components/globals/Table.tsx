"use client";

import React from "react";
import Loader from "./Loader";

interface Column {
  key: string;
  title: string;
  transform?: (value: any, row: any, index: number) => React.ReactNode;
}

interface TableProps {
  apiHit: boolean;
  columns: any[];
  tableData: Record<string, any>[];
}

const Table: React.FC<TableProps> = ({ apiHit, columns, tableData }) => {
  return (
    <div className="relative w-full overflow-x-auto">
      <table className="min-h-[150px] w-full text-center text-sm text-gray-600">
        <thead className="h-12 border-b border-kayhan-line bg-kayhan-mist text-[11px] uppercase tracking-wide text-gray-600">
          <tr>
            {columns.map((col, index) => (
              <th scope="col" className="whitespace-nowrap px-4 py-3 font-semibold" key={index}>
                {col.title}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {apiHit && tableData.length > 0 ? (
            tableData.map((row, ind) => (
              <tr
                className="border-b border-kayhan-line bg-white transition-colors last:border-0 hover:bg-kayhan-mist/60"
                key={row._id || ind} // Fallback to index if _id is missing
              >
                {columns.map((col, i) => (
                  <td
                    className="min-w-[100px] whitespace-nowrap px-4 py-3 font-medium text-kayhan-ink"
                    key={i}
                  >
                    {col.transform ? col.transform(row[col.key], row, ind) : row[col.key]}
                  </td>
                ))}
              </tr>
            ))
          ) : apiHit && tableData.length === 0 ? (
            <tr>
              <td colSpan={columns.length} className="py-10 text-center text-sm text-gray-500">
                Nothing to show yet.
              </td>
            </tr>
          ) : (
            <tr>
              <td colSpan={columns.length} className="text-center py-4">
                <Loader />
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
};

export default Table;
