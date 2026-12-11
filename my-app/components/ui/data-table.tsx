import type { ReactNode } from "react";

export function DataTable({
  columns,
  emptyMessage,
  children,
  isEmpty,
}: {
  columns: string[];
  emptyMessage: string;
  isEmpty: boolean;
  children?: ReactNode;
}) {
  return (
    <div className="w-full overflow-x-auto rounded-[8px] border border-[#d3e3ea] bg-white">
      <table className="w-full min-w-[600px] border-collapse text-left">
        <thead>
          <tr className="bg-[#dceef3]">
            {columns.map((column) => (
              <th
                key={column}
                scope="col"
                className="px-4 py-3 text-[13px] font-semibold text-[#010e21] whitespace-nowrap"
              >
                {column}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="text-[13px] text-[#010e21]">
          {isEmpty ? (
            <tr className="bg-white">
              <td
                colSpan={columns.length}
                className="px-4 py-8 text-center text-[13px] text-[#4a6478]"
              >
                {emptyMessage}
              </td>
            </tr>
          ) : (
            children
          )}
        </tbody>
      </table>
    </div>
  );
}
