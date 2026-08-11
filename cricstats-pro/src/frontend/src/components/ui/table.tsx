import React from "react";

type Props<T extends HTMLElement> = React.HTMLAttributes<T> & {
  children?: React.ReactNode;
};

export const Table = React.forwardRef<
  HTMLTableElement,
  Props<HTMLTableElement>
>(function Table({ children, className, ...props }, ref) {
  return (
    <table ref={ref} className={className} {...props}>
      {children}
    </table>
  );
});

export const TableHeader = React.forwardRef<
  HTMLTableSectionElement,
  Props<HTMLTableSectionElement>
>(function TableHeader({ children, className, ...props }, ref) {
  return (
    <thead ref={ref} className={className} {...props}>
      {children}
    </thead>
  );
});

export const TableBody = React.forwardRef<
  HTMLTableSectionElement,
  Props<HTMLTableSectionElement>
>(function TableBody({ children, className, ...props }, ref) {
  return (
    <tbody ref={ref} className={className} {...props}>
      {children}
    </tbody>
  );
});

export const TableRow = React.forwardRef<
  HTMLTableRowElement,
  Props<HTMLTableRowElement>
>(function TableRow({ children, className, ...props }, ref) {
  return (
    <tr ref={ref} className={className} {...props}>
      {children}
    </tr>
  );
});

export const TableHead = React.forwardRef<
  HTMLTableCellElement,
  Props<HTMLTableCellElement>
>(function TableHead({ children, className, ...props }, ref) {
  return (
    <th ref={ref} className={className} {...props}>
      {children}
    </th>
  );
});

export const TableCell = React.forwardRef<
  HTMLTableCellElement,
  Props<HTMLTableCellElement>
>(function TableCell({ children, className, ...props }, ref) {
  return (
    <td ref={ref} className={className} {...props}>
      {children}
    </td>
  );
});

export default Table;
