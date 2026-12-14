import React from 'react';

export default function RecipeList({ rows, headers }) {
  return (
    <>
      <table className="recipe-table recipe-table-desktop">
        <thead>
          <tr>
            <th>{headers[0]}</th>
            <th>{headers[1]}</th>
            <th>{headers[2]}</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i}>
              <td><strong>{r.name}</strong></td>
              <td className="amt-strong">{r.amt}</td>
              <td dangerouslySetInnerHTML={{ __html: r.note }} />
            </tr>
          ))}
        </tbody>
      </table>

      <div className="recipe-cards-mobile">
        {rows.map((r, i) => (
          <div key={i} className="recipe-card-item">
            <div className="recipe-card-head">
              <div className="recipe-card-name">{r.name}</div>
              <div className="recipe-card-amt">{r.amt}</div>
            </div>
            <div className="recipe-card-note" dangerouslySetInnerHTML={{ __html: r.note }} />
          </div>
        ))}
      </div>
    </>
  );
}
